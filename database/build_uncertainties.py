"""Build the canonical human-readable uncertainty report.

The YAML records remain authoritative. This report combines structured
cross-record catalog questions with an exhaustive index of every record node
marked unresolved, not publicly documented, or uncertain. Resolved audit
history belongs in DATASET_RECONCILIATION_REPORT.md, not this active report.
"""

from __future__ import annotations

from collections import Counter
from pathlib import Path
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parent
RECORDS = ROOT / "records"
OUTPUT = ROOT / "UNCERTAINTIES.md"
CATALOG_UNCERTAINTIES = ROOT / "catalog_uncertainties.yaml"
PROVISIONAL_DATASETS = ROOT / "provisional_datasets.yaml"
ACTIVE_STATUSES = {"unresolved", "not_publicly_documented"}
CATEGORY_TITLES = {
    "dataset_identity": "Active dataset-identity uncertainty",
    "catalog_limitation": "Deferred catalog limitations",
}


def walk(value: Any, path: str = ""):
    if isinstance(value, dict):
        yield path or "root", value
        for key, child in value.items():
            child_path = f"{path}.{key}" if path else str(key)
            yield from walk(child, child_path)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from walk(child, f"{path}[{index}]")


def compact(text: Any) -> str:
    if not text:
        return "No additional structured explanation; inspect the linked YAML record."
    return " ".join(str(text).split())


def collect_flags() -> dict[str, list[dict[str, str]]]:
    flagged: dict[str, list[dict[str, str]]] = {}
    for path in sorted(RECORDS.glob("*.yaml")):
        record = yaml.safe_load(path.read_text())
        items: list[dict[str, str]] = []
        for object_path, node in walk(record):
            status = node.get("status")
            confidence = node.get("confidence")
            if status not in ACTIVE_STATUSES and confidence != "uncertain":
                continue
            labels = []
            if status in ACTIVE_STATUSES:
                labels.append(f"status={status}")
            if confidence == "uncertain":
                labels.append("confidence=uncertain")
            items.append(
                {
                    "path": object_path,
                    "labels": ", ".join(labels),
                    "details": compact(
                        node.get("details")
                        or node.get("interpretation")
                        or node.get("uncertainty")
                    ),
                }
            )
        if items:
            flagged[path.name] = items
    return flagged


def load_catalog_uncertainties() -> list[dict[str, str]]:
    document = yaml.safe_load(CATALOG_UNCERTAINTIES.read_text())
    if document.get("schema_version") != 1:
        raise ValueError("catalog uncertainty schema_version must be 1")
    items = document.get("items", [])
    if not isinstance(items, list):
        raise ValueError("catalog uncertainty items must be a list")
    ids: set[str] = set()
    for item in items:
        required = {"id", "category", "status", "title", "details"}
        missing = sorted(required - item.keys())
        if missing:
            raise ValueError(f"catalog uncertainty missing {missing}")
        if item["id"] in ids:
            raise ValueError(f"duplicate catalog uncertainty {item['id']!r}")
        ids.add(item["id"])
        if item["category"] not in CATEGORY_TITLES:
            raise ValueError(f"unknown catalog uncertainty category {item['category']!r}")
        if item["status"] not in ACTIVE_STATUSES:
            raise ValueError(f"catalog uncertainty {item['id']!r} is not active")

    provisional = set(
        yaml.safe_load(PROVISIONAL_DATASETS.read_text()).get("identifiers", [])
    )
    represented = {
        item["provisional_identifier"]
        for item in items
        if item.get("provisional_identifier")
    }
    if provisional != represented:
        raise ValueError(
            "catalog uncertainty provisional identifiers do not match "
            f"provisional_datasets.yaml: expected {sorted(provisional)}, "
            f"found {sorted(represented)}"
        )
    return items


def render() -> str:
    flagged = collect_flags()
    catalog_items = load_catalog_uncertainties()
    label_counts: Counter[str] = Counter()
    total = 0
    for items in flagged.values():
        total += len(items)
        for item in items:
            for label in item["labels"].split(", "):
                label_counts[label] += 1

    lines = [
        "# Canonical uncertainty report",
        "",
        "This is the single human-readable uncertainty report for the public",
        "evaluation-protocol database. The structured YAML records remain the",
        "source of truth. Catalog-wide entries are generated from",
        "`database/catalog_uncertainties.yaml`; the record-level appendix is",
        "generated from explicit uncertainty fields in `database/records/*.yaml`.",
        "Resolved history is kept in `database/DATASET_RECONCILIATION_REPORT.md`.",
        "",
    ]
    for category, heading in CATEGORY_TITLES.items():
        lines.extend([f"## {heading}", ""])
        for item in catalog_items:
            if item["category"] != category:
                continue
            lines.extend([
                f"### {item['title']}",
                "",
                compact(item["details"]),
                "",
            ])
    lines.extend([
        "## Record-level uncertainty index",
        "",
        f"Generated from **{len(flagged)} records** containing **{total} flagged objects**:",
        "",
    ])
    for label, count in sorted(label_counts.items()):
        lines.append(f"- `{label}`: {count}")
    lines.extend(
        [
            "",
            "The index intentionally excludes `pipeline_completeness: partial`. Those",
            "labels describe documentation coverage, not a discrete unresolved claim.",
            "",
        ]
    )

    for filename, items in flagged.items():
        lines.extend([f"### [{filename}](records/{filename})", ""])
        for item in items:
            lines.append(
                f"- `{item['path']}` — **{item['labels']}** — {item['details']}"
            )
        lines.append("")

    return "\n".join(lines).rstrip() + "\n"


if __name__ == "__main__":
    OUTPUT.write_text(render())
    print(f"Wrote {OUTPUT}")
