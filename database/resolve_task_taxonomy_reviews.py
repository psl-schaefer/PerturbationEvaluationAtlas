#!/usr/bin/env python3
"""Recurate explicitly resolved task-taxonomy reviews from the frozen legacy source.

The first task-taxonomy migration intentionally removed unresolved contexts from
canonical records. Once a primary-source audit resolves one of those reviews,
this command reconstructs only the affected record from the pinned pre-migration
revision, applies the ordinary migration machinery, and replaces that record's
entries in the migration ledger.
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from collections import Counter
from datetime import date
from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from database.migrate_task_taxonomy import (
    LEDGER_PATH,
    PLAN_PATH,
    RECORDS,
    REPORTING_TIERS_PATH,
    load_dataset_modalities,
    load_plain,
    migrate_record,
    write_roundtrip,
)


def load_record_at_revision(record_name: str, revision: str) -> dict[str, Any]:
    completed = subprocess.run(
        ["git", "show", f"{revision}:database/records/{record_name}.yaml"],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
    )
    return yaml.safe_load(completed.stdout)


def resolution_keys(plan: dict[str, Any]) -> set[str]:
    return (
        set(plan.get("admit_contexts", {}))
        | set(plan.get("exclude_contexts", {}))
        | set(plan.get("replace_contexts", {}))
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="write resolved records and update the ledger")
    args = parser.parse_args()

    plan = load_plain(PLAN_PATH)
    source_revision = plan.get("review_source_revision")
    if not source_revision:
        raise ValueError("task taxonomy migration plan lacks review_source_revision")

    ledger_document = load_plain(LEDGER_PATH)
    existing_entries = list(ledger_document.get("contexts", []))
    configured = resolution_keys(plan)
    selected_entries = [
        entry
        for entry in existing_entries
        if entry["action"] == "review"
        and f"{entry['source_record']}/{entry['source_context_id']}" in configured
    ]
    selected_records = sorted({entry["source_record"] for entry in selected_entries})
    if not selected_records:
        print("No reviewed contexts have an explicit admission or replacement resolution")
        return 0

    dataset_modalities = load_dataset_modalities()
    reporting_tiers = load_plain(REPORTING_TIERS_PATH)
    reporting_evidence: dict[str, set[str]] = {}
    for rule in reporting_tiers.get("rules", []):
        reporting_evidence.setdefault(rule["paper"], set()).update(rule.get("evidence", []))

    migrated_records: dict[str, dict[str, Any]] = {}
    replacement_entries: list[dict[str, Any]] = []
    for record_name in selected_records:
        source = load_record_at_revision(record_name, source_revision)
        migrated, entries = migrate_record(
            record_name,
            source,
            dataset_modalities=dataset_modalities,
            pilot={},
            plan=plan,
            externally_referenced_evidence=reporting_evidence.get(record_name, set()),
        )
        unresolved = [entry for entry in entries if entry["action"] == "review"]
        if unresolved:
            unresolved_ids = ", ".join(entry["source_context_id"] for entry in unresolved)
            raise ValueError(f"{record_name}: unresolved source contexts remain: {unresolved_ids}")
        migrated_records[record_name] = migrated
        replacement_entries.extend(entries)

    preserved_entries = [
        entry for entry in existing_entries if entry["source_record"] not in migrated_records
    ]
    merged_entries = preserved_entries + replacement_entries
    merged_entries.sort(key=lambda entry: (entry["source_record"], entry["source_context_id"]))
    actions = Counter(entry["action"] for entry in merged_entries)

    target_contexts = 0
    for path in sorted(RECORDS.glob("*.yaml")):
        record = migrated_records.get(path.stem) or load_plain(path)
        target_contexts += len(record.get("contexts", []))

    print(f"Resolved {len(selected_entries)} reviewed contexts in {len(selected_records)} records")
    print(f"Source revision: {source_revision}")
    print(f"Migration actions after resolution: {dict(sorted(actions.items()))}")
    print(f"Result: {target_contexts} canonical contexts")

    if args.write:
        for record_name, record in migrated_records.items():
            write_roundtrip(RECORDS / f"{record_name}.yaml", record)
        updated_ledger = {
            "schema_version": ledger_document.get("schema_version", 1),
            "generated_on": date.today().isoformat(),
            "status": ledger_document.get("status", "production task-taxonomy migration ledger"),
            "review_source_revision": source_revision,
            "counts": {
                "source_contexts": len(merged_entries),
                "target_contexts": target_contexts,
                **dict(sorted(actions.items())),
            },
            "contexts": merged_entries,
        }
        write_roundtrip(LEDGER_PATH, updated_ledger)
        print(f"Wrote {len(migrated_records)} records and {LEDGER_PATH.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
