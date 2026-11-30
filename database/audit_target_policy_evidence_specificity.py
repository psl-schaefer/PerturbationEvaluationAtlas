#!/usr/bin/env python3
"""Audit specificity of comparison_features.target_gene_policy.evidence links.

Writes a per-evidence triage table to:
    database/audit_outputs/target_policy_evidence_specificity.csv
and prints corpus-wide distribution statistics.
"""

from __future__ import annotations

from collections import Counter
import csv
from pathlib import Path
import re
import statistics
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[1]
RECORDS = ROOT / "database" / "records"
OUTPUT = ROOT / "database" / "audit_outputs" / "target_policy_evidence_specificity.csv"

SHA40 = re.compile(r"^[0-9a-f]{40}$")

FIELDS = [
    "paper",
    "protocol_id",
    "policy",
    "confidence",
    "tp_evidence_count",
    "protocol_evidence_count",
    "flag_reason",
    "details",
    "unresolved_reason",
    "evidence_id",
    "source_type",
    "pinned_code",
    "only_used_by_target_policy",
    "in_protocol_evidence",
    "locator",
    "file_path",
    "excerpt",
    "interpretation",
]


def is_pinned_code(item: dict[str, Any]) -> bool:
    return (
        item.get("source_type") == "code"
        and bool(SHA40.fullmatch(str(item.get("commit") or "")))
        and bool(str(item.get("file_path") or "").strip())
        and bool(str(item.get("permalink") or "").strip())
    )


def non_target_policy_evidence_refs(document: dict[str, Any]) -> set[str]:
    refs: set[str] = set()
    for ctx in document.get("contexts") or []:
        refs.update(ctx.get("evidence") or [])
    for proto in document.get("protocols") or []:
        refs.update(proto.get("evidence") or [])
        for block_name in ("observed_representation", "predicted_representation"):
            block = proto.get(block_name) or {}
            refs.update(block.get("evidence") or [])
            for step in block.get("steps") or []:
                refs.update(step.get("evidence") or [])
        refs.update((proto.get("code_review") or {}).get("evidence") or [])
    for pipe in document.get("reporting_pipelines") or []:
        refs.update(pipe.get("evidence") or [])
        for step in pipe.get("steps") or []:
            refs.update(step.get("evidence") or [])
    return refs


def compact(text: Any) -> str:
    return " ".join(str(text or "").split())


def main() -> int:
    lengths: list[int] = []
    exact_copy_ge2 = 0
    superset_ge3 = 0
    na_with_ev = 0
    flagged_protocols = 0
    flagged_papers: set[str] = set()
    rows: list[dict[str, str]] = []

    for path in sorted(RECORDS.glob("*.yaml")):
        document = yaml.safe_load(path.read_text(encoding="utf-8"))
        paper = document["paper"]["citekey"]
        evidence_by_id = {item["id"]: item for item in document.get("evidence") or []}
        other_refs = non_target_policy_evidence_refs(document)

        for proto in document.get("protocols") or []:
            tp = proto["comparison_features"]["target_gene_policy"]
            policy = tp["policy"]
            tp_ev = list(tp.get("evidence") or [])
            proto_ev = list(proto.get("evidence") or [])
            lengths.append(len(tp_ev))

            reasons: list[str] = []
            if len(tp_ev) >= 3:
                reasons.append("len>=3")
            if len(tp_ev) >= 2 and set(tp_ev) == set(proto_ev):
                exact_copy_ge2 += 1
                reasons.append("verbatim_copy_ge2")
            if len(tp_ev) >= 3 and set(proto_ev) <= set(tp_ev):
                superset_ge3 += 1
            if policy == "not_applicable" and len(tp_ev) >= 1:
                na_with_ev += 1
                reasons.append("not_applicable_with_evidence")

            if not reasons:
                continue

            flagged_protocols += 1
            flagged_papers.add(paper)
            flag_str = ";".join(reasons)
            for ev_id in tp_ev:
                item = evidence_by_id[ev_id]
                rows.append({
                    "paper": paper,
                    "protocol_id": proto["id"],
                    "policy": policy,
                    "confidence": tp["confidence"],
                    "tp_evidence_count": str(len(tp_ev)),
                    "protocol_evidence_count": str(len(proto_ev)),
                    "flag_reason": flag_str,
                    "details": compact(tp.get("details")),
                    "unresolved_reason": compact(tp.get("unresolved_reason")),
                    "evidence_id": ev_id,
                    "source_type": str(item.get("source_type") or ""),
                    "pinned_code": "true" if is_pinned_code(item) else "false",
                    "only_used_by_target_policy": "true" if ev_id not in other_refs else "false",
                    "in_protocol_evidence": "true" if ev_id in proto_ev else "false",
                    "locator": compact(item.get("locator")),
                    "file_path": compact(item.get("file_path")),
                    "excerpt": compact(item.get("excerpt")),
                    "interpretation": compact(item.get("interpretation")),
                })

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    hist = Counter(lengths)
    ge4 = sum(1 for n in lengths if n >= 4)
    ge3 = sum(1 for n in lengths if n >= 3)
    print(f"Total protocols: {len(lengths)}")
    print(
        f"len(target_gene_policy.evidence): mean={statistics.mean(lengths):.2f}, "
        f"median={statistics.median(lengths):.1f}, max={max(lengths)}"
    )
    print(f"Distribution: {dict(sorted(hist.items()))}")
    print(f"Count == 0: {hist[0]}, == 1: {hist[1]}, == 2: {hist[2]}, >= 3: {ge3}, >= 4: {ge4}")
    print(f"Verbatim copy of protocol.evidence (len >= 2): {exact_copy_ge2}")
    print(f"Superset of protocol.evidence (len >= 3): {superset_ge3}")
    print(f"not_applicable with >= 1 evidence ID: {na_with_ev}")
    print(f"Flagged: {flagged_protocols} protocols across {len(flagged_papers)} papers ({len(rows)} evidence rows)")
    print(f"Wrote {OUTPUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
