#!/usr/bin/env python3
"""Create a sanitized public atlas snapshot from MetricHub's pilot outputs."""

from __future__ import annotations

import argparse
import calendar
import csv
from datetime import UTC, datetime
import json
from pathlib import Path
import re
import shutil
import subprocess
from typing import Any, Iterable

import yaml


PUBLIC_TABLES = (
    "protocols.csv",
    "protocol_contexts.csv",
    "evidence.csv",
    "summaries.csv",
)
PRIVATE_MARKERS = (
    "/Users/",
    "file://",
    "../LiteratureDB",
    "\\\\Users\\",
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--metrichub", type=Path, required=True)
    parser.add_argument(
        "--literaturedb",
        type=Path,
        help="LiteratureDB checkout (default: sibling of MetricHub)",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parents[1],
        help="Atlas repository root",
    )
    return parser.parse_args()


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as stream:
        return list(csv.DictReader(stream))


def write_csv(path: Path, rows: list[dict[str, Any]], fieldnames: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(stream, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )


def yaml_document(path: Path) -> dict[str, Any]:
    value = yaml.safe_load(path.read_text(encoding="utf-8"))
    return value if isinstance(value, dict) else {}


def authors(creators: Iterable[dict[str, Any]]) -> list[str]:
    values: list[str] = []
    for creator in creators:
        if creator.get("creator_type") != "author":
            continue
        if creator.get("name"):
            values.append(str(creator["name"]))
            continue
        first = str(creator.get("first_name") or "").strip()
        last = str(creator.get("last_name") or "").strip()
        name = " ".join(part for part in (first, last) if part)
        if name:
            values.append(name)
    return values


def normalized_date(value: str | None) -> tuple[str, str, str, int | None]:
    """Return source date, precision, deterministic sort date, and year."""
    source = (value or "").strip()
    if not source:
        return "", "missing", "9999-12-31", None

    timestamp = re.fullmatch(r"(\d{4})-(\d{1,2})-(\d{1,2})T.*", source)
    day = re.fullmatch(r"(\d{4})[-/](\d{1,2})[-/](\d{1,2})", source)
    month = re.fullmatch(r"(\d{4})-(\d{1,2})", source)
    reverse_month = re.fullmatch(r"(\d{1,2})/(\d{4})", source)
    year_only = re.fullmatch(r"(\d{4})", source)

    if timestamp or day:
        match = timestamp or day
        assert match is not None
        year, month_value, day_value = map(int, match.groups())
        sort_date = f"{year:04d}-{month_value:02d}-{day_value:02d}"
        return source, "day", sort_date, year
    if month:
        year, month_value = map(int, month.groups())
        last_day = calendar.monthrange(year, month_value)[1]
        return source, "month", f"{year:04d}-{month_value:02d}-{last_day:02d}", year
    if reverse_month:
        month_value, year = map(int, reverse_month.groups())
        last_day = calendar.monthrange(year, month_value)[1]
        return source, "month", f"{year:04d}-{month_value:02d}-{last_day:02d}", year
    if year_only:
        year = int(year_only.group(1))
        return source, "year", f"{year:04d}-12-31", year
    match = re.search(r"((?:19|20)\d{2})", source)
    year = int(match.group(1)) if match else None
    return source, "other", f"{year or 9999:04d}-12-31", year


def git_value(root: Path, *args: str) -> str:
    return subprocess.run(
        ["git", *args],
        cwd=root,
        check=True,
        text=True,
        capture_output=True,
    ).stdout.strip()


def publication_role(categories: set[str], fallback: str) -> str:
    if "challenge_paper" in categories:
        return "competition"
    if "benchmark_paper" in categories or fallback == "independent_benchmark":
        return "benchmark_paper"
    return "model_paper"


def scan_private_markers(value: Any, location: str = "root") -> list[str]:
    problems: list[str] = []
    if isinstance(value, dict):
        for key, item in value.items():
            problems.extend(scan_private_markers(item, f"{location}.{key}"))
    elif isinstance(value, list):
        for index, item in enumerate(value):
            problems.extend(scan_private_markers(item, f"{location}[{index}]"))
    elif isinstance(value, str):
        for marker in PRIVATE_MARKERS:
            if marker in value:
                problems.append(f"{location}: contains private marker {marker!r}")
    return problems


def main() -> int:
    args = parse_args()
    metrichub = args.metrichub.expanduser().resolve()
    literaturedb = (
        args.literaturedb.expanduser().resolve()
        if args.literaturedb
        else (metrichub.parent / "LiteratureDB").resolve()
    )
    output = args.output.expanduser().resolve()
    pilot = metrichub / "catalog/analyses/evaluation_protocol_pilot"
    source_outputs = pilot / "outputs"

    source_tables = {name: read_csv(source_outputs / name) for name in PUBLIC_TABLES}
    protocols = source_tables["protocols.csv"]
    work_ids = sorted({row["work_id"] for row in protocols})
    paper_keys = {row["work_id"]: row["paper"] for row in protocols}
    fallback_roles = {row["work_id"]: row["role"] for row in protocols}

    paper_records: dict[str, dict[str, Any]] = {}
    for path in (metrichub / "catalog/data/papers").glob("*.yaml"):
        record = yaml_document(path)
        work_id = str(record.get("work_id") or "")
        if work_id in work_ids:
            paper_records[work_id] = record

    papers: list[dict[str, Any]] = []
    roles_by_work: dict[str, str] = {}
    for work_id in work_ids:
        work_path = literaturedb / "works" / work_id / "work.yaml"
        if not work_path.is_file():
            raise SystemExit(f"Missing LiteratureDB work manifest: {work_path}")
        work = yaml_document(work_path)
        zotero = work.get("zotero") or {}
        paper_record = paper_records.get(work_id, {})
        categories = {str(item) for item in paper_record.get("category") or []}
        role = publication_role(categories, fallback_roles[work_id])
        roles_by_work[work_id] = role
        source_date, date_precision, sort_date, year = normalized_date(zotero.get("date"))
        creator_names = authors(zotero.get("creators") or [])
        notes = [str(item) for item in paper_record.get("notes") or []]
        if year is None:
            # Web resources and challenge pages do not always carry a Zotero
            # date. Preserve that provenance while using an explicit year in
            # their curated title/notes as a deterministic display fallback.
            fallback_year = re.search(
                r"\b((?:19|20)\d{2})\b",
                " ".join([str(zotero.get("title") or ""), *notes]),
            )
            if fallback_year:
                year = int(fallback_year.group(1))
                source_date = str(year)
                date_precision = "inferred_year"
                sort_date = f"{year:04d}-12-31"
        papers.append(
            {
                "work_id": work_id,
                "paper": paper_keys[work_id],
                "citekey": str(zotero.get("citekey") or paper_keys[work_id]),
                "title": str(zotero.get("title") or paper_keys[work_id]),
                "authors": creator_names,
                "authors_display": "; ".join(creator_names),
                "date": source_date,
                "date_precision": date_precision,
                "sort_date": sort_date,
                "year": year,
                "publication_role": role,
                "item_type": str(zotero.get("item_type") or ""),
                "venue": str(
                    zotero.get("publication_title")
                    or zotero.get("conference_name")
                    or zotero.get("publisher")
                    or ""
                ),
                "doi": str(zotero.get("doi") or ""),
                "url": str(zotero.get("url") or ""),
                "notes": notes,
                "citation_count": None,
                "citation_source": "",
                "citation_retrieved_at": "",
            }
        )

    for table_name in ("protocols.csv", "protocol_contexts.csv", "summaries.csv"):
        for row in source_tables[table_name]:
            if row.get("work_id") in roles_by_work and "role" in row:
                row["role"] = roles_by_work[row["work_id"]]

    dataset_names: dict[str, str] = {}
    for path in (metrichub / "catalog/data/datasets").glob("*.yaml"):
        record = yaml_document(path)
        slug = str(record.get("slug") or "")
        if slug:
            dataset_names[slug] = str(record.get("name") or slug)
    for row in source_tables["protocol_contexts.csv"]:
        dataset_names.setdefault(
            row["dataset"], row["dataset"].replace("_", " ").strip().title()
        )
    datasets = [
        {"id": key, "name": dataset_names[key]} for key in sorted(dataset_names)
    ]

    public_csv = output / "data"
    public_json = output / "public/data"
    if public_csv.exists():
        shutil.rmtree(public_csv)
    if public_json.exists():
        shutil.rmtree(public_json)
    public_csv.mkdir(parents=True)
    public_json.mkdir(parents=True)

    paper_csv_rows = [
        {
            **paper,
            "authors": paper["authors_display"],
            "notes": " | ".join(paper["notes"]),
        }
        for paper in papers
    ]
    paper_fields = [
        "work_id",
        "paper",
        "citekey",
        "title",
        "authors",
        "date",
        "date_precision",
        "sort_date",
        "year",
        "publication_role",
        "item_type",
        "venue",
        "doi",
        "url",
        "notes",
        "citation_count",
        "citation_source",
        "citation_retrieved_at",
    ]
    write_csv(public_csv / "papers.csv", paper_csv_rows, paper_fields)
    write_json(public_json / "papers.json", papers)
    write_json(public_json / "datasets.json", datasets)

    json_names = {
        "protocols.csv": "protocols.json",
        "protocol_contexts.csv": "contexts.json",
        "evidence.csv": "evidence.json",
        "summaries.csv": "summaries.json",
    }
    for source_name, rows in source_tables.items():
        if not rows:
            continue
        write_csv(public_csv / source_name, rows, list(rows[0]))
        write_json(public_json / json_names[source_name], rows)

    source_commit = git_value(metrichub, "rev-parse", "HEAD")
    source_dirty = bool(git_value(metrichub, "status", "--porcelain"))
    generated_at = datetime.now(UTC).replace(microsecond=0).isoformat()
    manifest = {
        "schema_version": 1,
        "generated_at": generated_at,
        "source_repository": "MetricHub",
        "source_commit": source_commit,
        "source_dirty": source_dirty,
        "counts": {
            "papers": len(papers),
            "protocols": len(protocols),
            "contexts": len(source_tables["protocol_contexts.csv"]),
            "evidence": len(source_tables["evidence.csv"]),
            "summaries": len(source_tables["summaries.csv"]),
            "competitions": sum(
                paper["publication_role"] == "competition" for paper in papers
            ),
        },
    }
    write_json(public_json / "manifest.json", manifest)
    write_json(public_csv / "manifest.json", manifest)

    problems = scan_private_markers(
        {
            "papers": papers,
            "datasets": datasets,
            **{name: rows for name, rows in source_tables.items()},
        }
    )
    if problems:
        raise SystemExit("Private paths detected:\n" + "\n".join(problems[:20]))

    print(json.dumps(manifest, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

