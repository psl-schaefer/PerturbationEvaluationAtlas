#!/usr/bin/env python3
"""Audit evidence-link specificity on reporting_pipelines and observed/predicted representations.

Writes a per-target triage table to:
    database/audit_outputs/pipeline_evidence_specificity.csv
and prints corpus-wide distribution statistics.
"""

from __future__ import annotations

import csv
from pathlib import Path
import re
import statistics
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[1]
RECORDS = ROOT / "database" / "records"
OUTPUT = ROOT / "database" / "audit_outputs" / "pipeline_evidence_specificity.csv"

SHA40 = re.compile(r"^[0-9a-f]{40}$")

FIELDS = [
    "paper",
    "entity_kind",
    "entity_id",
    "step_index",
    "operation",
    "status_or_completeness",
    "confidence",
    "evidence_count",
    "flag_reason",
    "evidence_ids",
]


def is_pinned_code(item: dict[str, Any]) -> bool:
    return (
        item.get("source_type") == "code"
        and bool(SHA40.fullmatch(str(item.get("commit") or "")))
        and bool(str(item.get("file_path") or "").strip())
        and bool(str(item.get("permalink") or "").strip())
    )


def summarize(name: str, values: list[int]) -> str:
    if not values:
        return f"{name}: empty"
    return (
        f"{name}: n={len(values)}, mean={statistics.mean(values):.2f}, "
        f"median={statistics.median(values):.1f}, max={max(values)}, "
        f">=3={sum(v >= 3 for v in values)}, >=5={sum(v >= 5 for v in values)}"
    )


def main() -> int:
    pipe_lens: list[int] = []
    pipe_step_lens: list[int] = []
    pipe_eq_proto = 0
    pipe_gt_steps = 0

    obs_lens: list[int] = []
    pred_lens: list[int] = []
    rep_step_lens: list[int] = []
    obs_eq_proto = 0
    pred_eq_proto = 0

    flagged_pipes = 0
    flagged_reps = 0
    flagged_papers: set[str] = set()
    rows: list[dict[str, str]] = []

    for path in sorted(RECORDS.glob("*.yaml")):
        doc = yaml.safe_load(path.read_text(encoding="utf-8"))
        paper = doc["paper"]["citekey"]
        protos = {pr["id"]: pr for pr in (doc.get("protocols") or [])}

        for pipe in doc.get("reporting_pipelines") or []:
            pev = list(pipe.get("evidence") or [])
            steps = pipe.get("steps") or []
            pipe_lens.append(len(pev))
            for s in steps:
                pipe_step_lens.append(len(s.get("evidence") or []))

            inp_union: set[str] = set()
            for iid in pipe.get("inputs") or []:
                if iid in protos:
                    inp_union.update(protos[iid].get("evidence") or [])
            step_union = {e for s in steps for e in (s.get("evidence") or [])}
            max_step = max((len(s.get("evidence") or []) for s in steps), default=0)

            reasons: list[str] = []
            if len(pev) >= 3:
                reasons.append("pipe_len>=3")
            if len(pev) >= 2 and set(pev) == inp_union:
                pipe_eq_proto += 1
                reasons.append("pipe_eq_input_protocol")
            if steps and step_union and len(set(pev) - step_union) >= 1:
                if len(set(pev) - step_union) >= 2:
                    pipe_gt_steps += 1
                reasons.append("pipe_extra_beyond_steps")
            if max_step >= 3:
                reasons.append("step_len>=3")

            if reasons:
                flagged_pipes += 1
                flagged_papers.add(paper)
                flag_str = ";".join(reasons)
                rows.append({
                    "paper": paper,
                    "entity_kind": "reporting_pipeline",
                    "entity_id": pipe["id"],
                    "step_index": "",
                    "operation": "",
                    "status_or_completeness": str(pipe.get("status") or ""),
                    "confidence": str(pipe.get("confidence") or ""),
                    "evidence_count": str(len(pev)),
                    "flag_reason": flag_str,
                    "evidence_ids": ";".join(pev),
                })
                for idx, s in enumerate(steps):
                    sev = list(s.get("evidence") or [])
                    rows.append({
                        "paper": paper,
                        "entity_kind": "reporting_pipeline_step",
                        "entity_id": pipe["id"],
                        "step_index": str(idx),
                        "operation": str(s.get("operation") or ""),
                        "status_or_completeness": str(pipe.get("status") or ""),
                        "confidence": str(s.get("confidence") or ""),
                        "evidence_count": str(len(sev)),
                        "flag_reason": flag_str,
                        "evidence_ids": ";".join(sev),
                    })

        for pr in protos.values():
            pr_ev = set(pr.get("evidence") or [])
            for side in ("observed_representation", "predicted_representation"):
                blk = pr[side]
                bev = list(blk.get("evidence") or [])
                steps = blk.get("steps") or []
                if side == "observed_representation":
                    obs_lens.append(len(bev))
                    if len(bev) >= 2 and set(bev) == pr_ev:
                        obs_eq_proto += 1
                else:
                    pred_lens.append(len(bev))
                    if len(bev) >= 2 and set(bev) == pr_ev:
                        pred_eq_proto += 1
                for s in steps:
                    if s.get("evidence") is not None:
                        rep_step_lens.append(len(s.get("evidence") or []))

                max_step = max((len(s.get("evidence") or []) for s in steps), default=0)
                reasons = []
                if len(bev) >= 3:
                    reasons.append("rep_len>=3")
                if len(bev) >= 2 and set(bev) == pr_ev:
                    reasons.append("rep_eq_protocol")
                if max_step >= 3:
                    reasons.append("rep_step_len>=3")

                if reasons:
                    flagged_reps += 1
                    flagged_papers.add(paper)
                    flag_str = ";".join(reasons)
                    rows.append({
                        "paper": paper,
                        "entity_kind": side,
                        "entity_id": pr["id"],
                        "step_index": "",
                        "operation": "",
                        "status_or_completeness": str(blk.get("pipeline_completeness") or ""),
                        "confidence": "",
                        "evidence_count": str(len(bev)),
                        "flag_reason": flag_str,
                        "evidence_ids": ";".join(bev),
                    })
                    for idx, s in enumerate(steps):
                        if s.get("evidence") is None:
                            continue
                        sev = list(s.get("evidence") or [])
                        rows.append({
                            "paper": paper,
                            "entity_kind": f"{side}_step",
                            "entity_id": pr["id"],
                            "step_index": str(idx),
                            "operation": str(s.get("operation") or ""),
                            "status_or_completeness": str(blk.get("pipeline_completeness") or ""),
                            "confidence": "",
                            "evidence_count": str(len(sev)),
                            "flag_reason": flag_str,
                            "evidence_ids": ";".join(sev),
                        })

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    print(summarize("reporting_pipelines[].evidence", pipe_lens))
    print(f"  verbatim copy of input protocol.evidence (len>=2): {pipe_eq_proto}")
    print(f"  >=2 extra IDs beyond steps[].evidence union: {pipe_gt_steps}")
    print(summarize("reporting_pipelines[].steps[].evidence", pipe_step_lens))
    print(summarize("observed_representation.evidence", obs_lens))
    print(f"  verbatim copy of protocol.evidence (len>=2): {obs_eq_proto}")
    print(summarize("predicted_representation.evidence", pred_lens))
    print(f"  verbatim copy of protocol.evidence (len>=2): {pred_eq_proto}")
    print(summarize("representation.steps[].evidence (non-null)", rep_step_lens))
    print(
        f"Flagged: {flagged_pipes} reporting_pipelines + {flagged_reps} representations "
        f"across {len(flagged_papers)} papers ({len(rows)} rows)"
    )
    print(f"Wrote {OUTPUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
