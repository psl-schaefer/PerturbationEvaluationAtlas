#!/usr/bin/env python3
"""Build public JSON assets from the Atlas's canonical v3 database outputs."""

from __future__ import annotations

import calendar
import csv
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import subprocess
from typing import Any, Iterable

import yaml


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
PUBLIC = ROOT / "public" / "data"
DATABASE = ROOT / "database"
TABLES = {
    "protocols.csv": "protocols.json",
    "protocol_contexts.csv": "contexts.json",
    "evidence.csv": "evidence.json",
    "reporting_pipelines.csv": "reporting_pipelines.json",
}
PRIVATE_MARKERS = ("/Users/", "/home/", "file://", "../LiteratureDB", "\\\\Users\\")
POSIX_PRIVATE_PATH = re.compile(
    r"(?<![A-Za-z0-9:/])/(?:Users|home)/[^\s\"']+"
)
WINDOWS_PRIVATE_PATH = re.compile(
    r"(?i)(?<![A-Za-z0-9])(?:[A-Z]:)?\\Users\\[^\s\"']+"
)


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as stream:
        return list(csv.DictReader(stream))


def write_csv(path: Path, rows: list[dict[str, Any]], fields: list[str]) -> None:
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(
            stream, fieldnames=fields, extrasaction="ignore", lineterminator="\n"
        )
        writer.writeheader()
        writer.writerows(rows)


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )


def authors(creators: Iterable[dict[str, Any]]) -> list[str]:
    values: list[str] = []
    for creator in creators:
        if creator.get("creator_type") != "author":
            continue
        if creator.get("name"):
            values.append(str(creator["name"]))
            continue
        name = " ".join(
            value for value in (
                str(creator.get("first_name") or "").strip(),
                str(creator.get("last_name") or "").strip(),
            ) if value
        )
        if name:
            values.append(name)
    return values


def normalized_date(value: str | None) -> tuple[str, str, str, int | None]:
    source = (value or "").strip()
    if not source:
        return "", "missing", "9999-12-31", None
    day = re.fullmatch(r"(\d{4})[-/](\d{1,2})[-/](\d{1,2})", source)
    month = re.fullmatch(r"(\d{4})-(\d{1,2})", source)
    year_only = re.fullmatch(r"(\d{4})", source)
    if day:
        year, month_value, day_value = map(int, day.groups())
        return source, "day", f"{year:04d}-{month_value:02d}-{day_value:02d}", year
    if month:
        year, month_value = map(int, month.groups())
        last_day = calendar.monthrange(year, month_value)[1]
        return source, "month", f"{year:04d}-{month_value:02d}-{last_day:02d}", year
    if year_only:
        year = int(year_only.group(1))
        return source, "year", f"{year:04d}-12-31", year
    match = re.search(r"((?:19|20)\d{2})", source)
    year = int(match.group(1)) if match else None
    return source, "other", f"{year or 9999:04d}-12-31", year


def publication_role(record: dict[str, Any]) -> str:
    if record["paper"]["record_type"] == "challenge":
        return "competition"
    if record["paper"]["record_type"] == "model_release":
        return "model_release"
    if record["paper"]["role"] == "independent_benchmark":
        return "benchmark_paper"
    return "model_paper"


def scan_private(value: Any, location: str = "root") -> list[str]:
    findings: list[str] = []
    if isinstance(value, dict):
        for key, item in value.items():
            findings.extend(scan_private(item, f"{location}.{key}"))
    elif isinstance(value, list):
        for index, item in enumerate(value):
            findings.extend(scan_private(item, f"{location}[{index}]"))
    elif isinstance(value, str):
        if POSIX_PRIVATE_PATH.search(value) or WINDOWS_PRIVATE_PATH.search(value):
            findings.append(f"{location}: contains a local user path")
        for marker in ("file://", "../LiteratureDB"):
            if marker in value:
                findings.append(f"{location}: contains private marker {marker!r}")
    return findings


def sanitize_public(value: Any) -> Any:
    """Redact local filesystem paths while preserving source evidence privately."""

    if isinstance(value, dict):
        return {key: sanitize_public(item) for key, item in value.items()}
    if isinstance(value, list):
        return [sanitize_public(item) for item in value]
    if isinstance(value, str):
        value = POSIX_PRIVATE_PATH.sub("<redacted-local-path>", value)
        return WINDOWS_PRIVATE_PATH.sub("<redacted-local-path>", value)
    return value


def main() -> int:
    records = [
        yaml.safe_load(path.read_text(encoding="utf-8"))
        for path in sorted((DATABASE / "records").glob("*.yaml"))
    ]
    record_by_work = {record["paper"]["work_id"]: record for record in records}
    registry = json.loads((DATABASE / "work_registry.json").read_text(encoding="utf-8"))
    works = {work["work_id"]: work for work in registry["works"]}

    papers: list[dict[str, Any]] = []
    for work_id, record in sorted(record_by_work.items()):
        work = works[work_id]
        release = record.get("model_release") or {}
        names = authors(work.get("creators") or [])
        date, precision, sort_date, year = normalized_date(work.get("date"))
        if year is None:
            # A missing bibliographic date must not be inferred from dataset names
            # elsewhere in the record (for example ``adamson2016``).  Citekeys and
            # top-level coverage labels may encode the publication/challenge year;
            # otherwise the public registry remains explicitly undated.
            fallback = re.search(
                r"(?<!\d)((?:19|20)\d{2})(?!\d)",
                f"{record['paper']['citekey']} {record.get('coverage', '')}",
            )
            if fallback:
                year = int(fallback.group(1))
                date = str(year)
                precision = "inferred_year"
                sort_date = f"{year:04d}-12-31"
        papers.append({
            "work_id": work_id,
            "paper": record["paper"]["citekey"],
            "citekey": work.get("citekey") or record["paper"]["citekey"],
            "display_name": record["paper"].get("display_name") or "",
            "title": work.get("title") or record["paper"]["citekey"],
            "authors": names,
            "authors_display": "; ".join(names),
            "date": date,
            "date_precision": precision,
            "sort_date": sort_date,
            "year": year,
            "publication_role": publication_role(record),
            "item_type": work.get("item_type") or "",
            "venue": work.get("publication_title") or work.get("conference_name") or work.get("publisher") or "",
            "doi": work.get("doi") or "",
            "url": work.get("url") or "",
            "notes": [],
            "citation_count": None,
            "citation_source": "",
            "citation_retrieved_at": "",
            "repository_url": release.get("repository_url") or "",
            "software_version": release.get("version") or "",
            "source_commit": release.get("source_commit") or "",
            "software_license": release.get("license") or "",
            "curation_status": release.get("curation_status") or "",
            "reviewed_at": str(release.get("reviewed_at") or ""),
            "review_trigger": release.get("review_trigger") or "",
            "availability_note": release.get("availability_note") or "",
        })

    datasets: list[dict[str, Any]] = []
    for path in sorted((DATABASE / "datasets").glob("*.yaml")):
        item = yaml.safe_load(path.read_text(encoding="utf-8"))
        datasets.append({
            "id": item["slug"],
            "record_kind": item.get("record_kind") or "dataset",
            "short_name": item.get("short_name") or item.get("name") or item["slug"],
            "name": item.get("name") or item["slug"],
            "status": item["status"],
            "source_year": item.get("source_year"),
            "organism_taxonomy_ids": item.get("organism_taxonomy_ids") or [],
            "perturbation_modalities": item.get("perturbation_modalities") or [],
            "cell_system": item.get("cell_system") or "",
            "collection_id": item.get("collection_id") or "",
            "constituent_dataset_ids": item.get("constituent_dataset_ids") or [],
            "constituent_scope": item.get("constituent_scope") or "",
            "collection_details": item.get("collection_details") or "",
            "source_urls": item.get("source_urls") or [],
            "named_subsets": [
                {
                    **subset,
                    "broader_subset_ids": subset.get("broader_subset_ids") or [],
                }
                for subset in item.get("named_subsets", [])
            ],
        })
    contexts = read_csv(DATA / "protocol_contexts.csv")
    datasets_by_id = {item["id"]: item for item in datasets}
    for dataset_id in sorted({row["dataset"] for row in contexts}):
        datasets_by_id.setdefault(dataset_id, {
            "id": dataset_id,
            "record_kind": "dataset",
            "short_name": dataset_id.replace("_", " ").title(),
            "name": dataset_id.replace("_", " ").title(),
            "status": "provisional",
            "source_year": None,
            "organism_taxonomy_ids": [],
            "perturbation_modalities": [],
            "cell_system": "",
            "collection_id": "",
            "constituent_dataset_ids": [],
            "constituent_scope": "",
            "collection_details": "",
            "source_urls": [],
            "named_subsets": [],
        })
    datasets = [datasets_by_id[key] for key in sorted(datasets_by_id)]

    tables = {name: read_csv(DATA / name) for name in TABLES}
    public_tables = sanitize_public(tables)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    obsolete = PUBLIC / "summaries.json"
    if obsolete.exists():
        obsolete.unlink()
    paper_fields = [
        "work_id", "paper", "citekey", "display_name", "title", "authors", "date",
        "date_precision", "sort_date", "year", "publication_role", "item_type",
        "venue", "doi", "url", "notes", "citation_count", "citation_source",
        "citation_retrieved_at",
    ]
    write_csv(DATA / "papers.csv", [
        {**paper, "authors": "; ".join(paper["authors"]), "notes": " | ".join(paper["notes"])}
        for paper in papers
    ], paper_fields)
    write_json(PUBLIC / "papers.json", papers)
    write_json(PUBLIC / "datasets.json", datasets)
    for csv_name, json_name in TABLES.items():
        write_json(PUBLIC / json_name, public_tables[csv_name])

    commit = subprocess.run(
        ["git", "rev-parse", "HEAD"], cwd=ROOT, check=True,
        capture_output=True, text=True,
    ).stdout.strip()
    dirty = bool(subprocess.run(
        ["git", "status", "--porcelain"], cwd=ROOT, check=True,
        capture_output=True, text=True,
    ).stdout.strip())
    release = json.loads((ROOT / "content" / "release.json").read_text(encoding="utf-8"))
    manifest = {
        "schema_version": 4,
        "atlas_version": release["version"],
        "release_status": release["status"],
        "generated_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "source_repository": "PerturbationEvaluationAtlas",
        "source_commit": commit,
        "source_dirty": dirty,
        "audit_baseline": "MetricHub ffc0697a",
        "counts": {
            "papers": len(papers),
            "datasets": len(datasets),
            "protocols": len(tables["protocols.csv"]),
            "contexts": len(contexts),
            "evidence": len(tables["evidence.csv"]),
            "reporting_pipelines": len(tables["reporting_pipelines.csv"]),
            "model_papers": sum(paper["publication_role"] == "model_paper" for paper in papers),
            "model_releases": sum(paper["publication_role"] == "model_release" for paper in papers),
            "benchmark_papers": sum(paper["publication_role"] == "benchmark_paper" for paper in papers),
            "competitions": sum(paper["publication_role"] == "competition" for paper in papers),
        },
    }
    write_json(PUBLIC / "manifest.json", manifest)
    write_json(DATA / "manifest.json", manifest)

    findings = scan_private({
        "papers": papers,
        "datasets": datasets,
        "tables": public_tables,
    })
    if findings:
        raise SystemExit("Private paths detected:\n" + "\n".join(findings[:20]))
    print(json.dumps(manifest, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
