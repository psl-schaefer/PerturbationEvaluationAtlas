#!/usr/bin/env python3
"""Refresh the sanitized public work registry from a local LiteratureDB.

This maintainer-only sync reads private local metadata but writes no paths,
PDFs, Markdown, or repository checkouts into the Atlas.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
from typing import Any

import yaml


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
    requested: set[str] = set()
    for path in sorted((database / "records").glob("*.yaml")):
        record = yaml.safe_load(path.read_text(encoding="utf-8"))
        paper_work_id = str(record["paper"]["work_id"])
        requested.add(paper_work_id)
        for evidence in record.get("evidence", []):
            requested.add(str(evidence.get("source_work_id") or paper_work_id))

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
    source_by_id = {item["work_id"]: item for item in source.get("works", [])}
    missing = sorted(requested - set(source_by_id))
    if missing:
        raise SystemExit(f"LiteratureDB is missing referenced works: {missing}")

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
