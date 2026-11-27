#!/usr/bin/env python3
"""Refresh the sanitized public work registry from a local LiteratureDB.

This maintainer-only sync reads private local metadata but writes no paths,
PDFs, Markdown, or repository checkouts into the Atlas. Code-only model
releases retain their committed public-registry metadata until a scholarly
work becomes available in LiteratureDB.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
from typing import Any

import yaml


def collect_requirements(database: Path) -> tuple[set[str], set[str], set[str]]:
    """Return all requested IDs, LiteratureDB-required IDs, and model releases."""
    requested: set[str] = set()
    literature_required: set[str] = set()
    model_releases: set[str] = set()

    for path in sorted((database / "records").glob("*.yaml")):
        record = yaml.safe_load(path.read_text(encoding="utf-8"))
        paper = record["paper"]
        paper_work_id = str(paper["work_id"])
        requested.add(paper_work_id)
        if paper.get("record_type") == "model_release":
            model_releases.add(paper_work_id)
        else:
            literature_required.add(paper_work_id)

        for evidence in record.get("evidence", []):
            evidence_work_id = str(evidence.get("source_work_id") or paper_work_id)
            requested.add(evidence_work_id)
            literature_required.add(evidence_work_id)

    return requested, literature_required, model_releases


def load_existing_registry(database: Path) -> dict[str, dict[str, Any]]:
    """Load committed public metadata used only for code-only model releases."""
    path = database / "work_registry.json"
    if not path.exists():
        return {}
    registry = json.loads(path.read_text(encoding="utf-8"))
    return {item["work_id"]: item for item in registry.get("works", [])}


def resolve_sources(
    *,
    requested: set[str],
    literature_required: set[str],
    model_releases: set[str],
    literature_by_id: dict[str, dict[str, Any]],
    existing_by_id: dict[str, dict[str, Any]],
) -> dict[str, dict[str, Any]]:
    """Resolve scholarly works from LiteratureDB and code-only releases locally."""
    missing_literature = sorted(literature_required - set(literature_by_id))
    if missing_literature:
        raise SystemExit(
            f"LiteratureDB is missing referenced scholarly works: {missing_literature}"
        )

    fallback_ids = (requested - set(literature_by_id)) & model_releases
    missing_release_metadata = sorted(fallback_ids - set(existing_by_id))
    if missing_release_metadata:
        raise SystemExit(
            "Code-only model releases lack committed public-registry metadata: "
            f"{missing_release_metadata}"
        )

    unresolved = sorted(
        requested - set(literature_by_id) - fallback_ids
    )
    if unresolved:
        raise SystemExit(f"Unable to resolve referenced works: {unresolved}")

    return {
        work_id: literature_by_id.get(work_id) or existing_by_id[work_id]
        for work_id in requested
    }


def arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--literaturedb", type=Path, required=True)
    parser.add_argument(
        "--database",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "database",
    )
    return parser.parse_args()


def main() -> int:
    args = arguments()
    database = args.database.resolve()
    requested, literature_required, model_releases = collect_requirements(database)
    existing_by_id = load_existing_registry(database)

    completed = subprocess.run(
        [
            "uv", "run", "--project", str(args.literaturedb.resolve()),
            "literature", "export", "--root", str(args.literaturedb.resolve()),
            "--format", "json",
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    source = json.loads(completed.stdout)
    literature_by_id = {item["work_id"]: item for item in source.get("works", [])}
    source_by_id = resolve_sources(
        requested=requested,
        literature_required=literature_required,
        model_releases=model_releases,
        literature_by_id=literature_by_id,
        existing_by_id=existing_by_id,
    )

    public_works: list[dict[str, Any]] = []
    for work_id in sorted(requested):
        work = source_by_id[work_id]
        public_works.append({
            key: work.get(key)
            for key in (
                "work_id", "citekey", "item_type", "title", "creators", "date",
                "doi", "url", "publication_title", "conference_name", "publisher",
            )
        } | {
            "documents": [
                {
                    "sha256": document.get("sha256"),
                    "source_url": document.get("source_url"),
                    "document_type": document.get("document_type"),
                    "manuscript_stage": document.get("manuscript_stage"),
                }
                for document in work.get("documents", [])
            ]
        })

    output = database / "work_registry.json"
    output.write_text(
        json.dumps(
            {"schema_version": 1, "works": public_works},
            ensure_ascii=False,
            indent=2,
        ) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(public_works)} public work records to {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
