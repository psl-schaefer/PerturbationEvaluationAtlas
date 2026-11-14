#!/usr/bin/env python3
"""Audit every v2.2 AtomicProtocol against its v3.0 migrated record."""

from __future__ import annotations

import csv
import subprocess
from collections import Counter
from pathlib import Path
from typing import Any

import yaml

try:
    from database.migrate_v3 import migrate_reporting_steps
except ModuleNotFoundError:  # direct script execution: python database/audit_v3_migration.py
    from migrate_v3 import migrate_reporting_steps


ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[2]
DATA_DIR = ROOT / "records"
OUTPUT = ROOT / "audit_outputs" / "protocol_review_audit.csv"
REPORT = ROOT / "V3_MIGRATION_AUDIT.md"
ADJUDICATIONS = ROOT / "ontology_reviews" / "migration_parity_adjudication.csv"
BASELINE_REF = "c486af2"

ADJUDICATION_STATUSES = {
    "intentional_source_backed",
    "unresolved_source_limitation",
    "corrected_now",
}

APPROVED_PROTOCOL_REMOVALS = {
    "perturbhd.yaml": {
        "normalized_mae_all",
        "normalized_mse_all",
        "normalized_pearson_all",
        "normalized_mae_top100",
        "normalized_mse_top100",
        "normalized_pearson_top100",
    },
}

APPROVED_SUMMARY_REVISIONS = {
    ("luoCrossmodalTransferEnables2026", "external_equal_mean_metric_rank"):
        "Pinned GRAFT v0.1.0 code corrects the twelve equally ranked metric inputs.",
}


FIELDS = [
    "protocol_id",
    "paper",
    "mechanical_parity",
    "representation_status",
    "code_review_outcome",
    "code_evidence_ids",
    "reporting_pipeline_status",
    "issues",
]


def load_adjudications(rows: list[dict[str, str]]) -> list[dict[str, str]]:
    """Load and validate the row-complete manual review of migration differences."""
    if not ADJUDICATIONS.exists():
        return []
    with ADJUDICATIONS.open(newline="") as handle:
        adjudications = list(csv.DictReader(handle))
    current = {row["protocol_id"]: row for row in rows if row["issues"]}
    seen: set[str] = set()
    errors: list[str] = []
    for item in adjudications:
        protocol_id = item.get("protocol_id", "")
        if not protocol_id or protocol_id in seen:
            errors.append(f"invalid or duplicate protocol_id {protocol_id!r}")
            continue
        seen.add(protocol_id)
        row = current.get(protocol_id)
        if row is None:
            errors.append(f"{protocol_id}: no longer appears in the migration review queue")
            continue
        if item.get("paper") != row["paper"]:
            errors.append(f"{protocol_id}: paper changed")
        if item.get("mechanical_parity") != row["mechanical_parity"]:
            errors.append(f"{protocol_id}: mechanical parity changed")
        if item.get("issues") != row["issues"]:
            errors.append(f"{protocol_id}: issue set changed; re-review required")
        if item.get("adjudication") not in ADJUDICATION_STATUSES:
            errors.append(f"{protocol_id}: invalid adjudication {item.get('adjudication')!r}")
        if not item.get("rationale") or not item.get("canonical_change"):
            errors.append(f"{protocol_id}: rationale and canonical_change are required")
    missing = sorted(set(current) - seen)
    if missing:
        errors.append(f"{len(missing)} migration differences lack adjudication")
    if errors:
        joined = "\n".join(f"- {error}" for error in errors)
        raise SystemExit(f"Migration adjudication validation failed:\n{joined}")
    return adjudications


def old_document(path: Path) -> dict[str, Any]:
    relative = path.relative_to(REPO)
    result = subprocess.run(
        ["git", "show", f"{BASELINE_REF}:{relative}"],
        cwd=REPO,
        check=True,
        capture_output=True,
        text=True,
    )
    return yaml.safe_load(result.stdout)


def audit_protocol_identifiers(
    path: Path,
    old_protocols: dict[str, dict[str, Any]],
    new_protocols: dict[str, dict[str, Any]],
    pipelines: dict[str, dict[str, Any]],
) -> set[str]:
    """Allow only reviewed atomic removals preserved as reporting pipelines."""
    old_ids = set(old_protocols)
    new_ids = set(new_protocols)
    added = new_ids - old_ids
    removed = old_ids - new_ids
    approved_removed = APPROVED_PROTOCOL_REMOVALS.get(path.name, set())
    if added or removed != approved_removed:
        raise ValueError(
            f"{path}: protocol identifiers changed "
            f"(added={sorted(added)}, removed={sorted(removed)})"
        )
    for protocol_id in sorted(removed):
        pipeline = pipelines.get(f"{protocol_id}__reported")
        inputs = set((pipeline or {}).get("inputs") or [])
        if not pipeline or not inputs or not inputs <= new_ids:
            raise ValueError(
                f"{path}: removed protocol {protocol_id!r} is not preserved "
                "by a reporting pipeline over current atomic inputs"
            )
    return removed


def expected_feature_set(value: str) -> tuple[str, str | None]:
    if value == "DEG-significance":
        return "DEG", "significance"
    if value == "DEG-effect":
        return "DEG", "effect"
    return value, None


def expected_reference(old: dict[str, Any]) -> str:
    if old.get("reference_basis"):
        return old["reference_basis"]
    return {
        "uncentered": "none",
        "control-centered": "control",
        "control-logfc": "control",
        "control-ratio": "control",
        "pert-centered": "training_perturbations",
        "other": "other",
    }[old["centering"]]


def expected_weighting(old: dict[str, Any]) -> str:
    return "uniform" if old.get("weighting", "uniform") == "uniform" else "continuous"


def audit_protocol(
    citekey: str,
    old: dict[str, Any],
    new: dict[str, Any],
    evidence: dict[str, dict[str, Any]],
    pipelines: dict[str, dict[str, Any]],
) -> dict[str, str]:
    issues: list[str] = []
    for field in (
        "id",
        "contexts",
        "metric_family",
        "metric_reported",
        "metric_canonical",
        "ranking_equivalence_family",
        "evidence",
        "confidence",
    ):
        if field == "metric_family" and old.get(field) is None:
            continue
        if old.get(field) != new.get(field):
            issues.append(f"changed:{field}")
    observed = new["observed_representation"]
    predicted = new["predicted_representation"]
    if observed["output"]["population"] != old["population"]:
        issues.append("changed:observed_population")
    if predicted["output"]["population"] != old["population"]:
        issues.append("changed:predicted_population")
    if observed["output"]["space"] != old["space"]:
        issues.append("changed:observed_space")
    if predicted["output"]["space"] != old["space"]:
        issues.append("changed:predicted_space")
    expected_set, expected_basis = expected_feature_set(old["feature_set"])
    features = new["comparison_features"]
    if features["feature_set"] != expected_set:
        issues.append("changed:feature_set")
    if features.get("feature_ranking_basis") != expected_basis:
        issues.append("changed:feature_ranking_basis")
    if old.get("feature_k") != features.get("k"):
        issues.append("changed:feature_k")
    if any(
        features.get(field) is not None
        for field in (
            "feature_universe_set",
            "feature_universe_k",
            "feature_universe_ranking",
        )
    ):
        issues.append("added:feature_universe")
    if new["feature_weighting"]["weighting"] != expected_weighting(old):
        issues.append("changed:weighting")
    if new["reference_population"] != expected_reference(old):
        issues.append("changed:reference_population")

    review = new["code_review"]
    code_ids = review.get("evidence", [])
    if review["outcome"] == "code_evidence_linked":
        if not code_ids or any(evidence[item]["source_type"] != "code" for item in code_ids):
            issues.append("invalid:code_review_link")
    elif code_ids:
        issues.append("invalid:no_verifiable_code_has_links")

    pipeline_id = f"{old['id']}__reported"
    pipeline = pipelines.get(pipeline_id)
    old_steps = old.get("post_metric_steps", [])
    old_status = old.get("post_metric_status")
    if old_steps:
        if not pipeline:
            issues.append("missing:reporting_pipeline")
        elif pipeline.get("steps") != migrate_reporting_steps(old_steps):
            issues.append("changed:reporting_steps")
    elif old_status in {"unresolved", "not_publicly_documented"}:
        if not pipeline or pipeline.get("status") != old_status:
            issues.append("changed:reporting_status")
    elif old_status == "not_applicable" and pipeline:
        issues.append("unexpected:identity_pipeline")

    representation_status = "+".join(
        sorted(
            {
                observed["pipeline_completeness"],
                predicted["pipeline_completeness"],
            }
        )
    )
    return {
        "protocol_id": f"{citekey}__{old['id']}",
        "paper": citekey,
        "mechanical_parity": "pass" if not issues else "review",
        "representation_status": representation_status,
        "code_review_outcome": review["outcome"],
        "code_evidence_ids": ";".join(f"{citekey}__{item}" for item in code_ids),
        "reporting_pipeline_status": pipeline.get("status", "direct_atomic_result") if pipeline else "direct_atomic_result",
        "issues": ";".join(issues),
    }


def main() -> None:
    rows: list[dict[str, str]] = []
    old_summaries = 0
    new_summary_pipelines = 0
    revised_summary_pipelines: list[tuple[str, str, str]] = []
    approved_removals: list[str] = []
    for path in sorted(DATA_DIR.glob("*.yaml")):
        old = old_document(path)
        new = yaml.safe_load(path.read_text())
        citekey = new["paper"]["citekey"]
        old_protocols = {item["id"]: item for item in old["protocols"]}
        new_protocols = {item["id"]: item for item in new["protocols"]}
        evidence = {item["id"]: item for item in new["evidence"]}
        pipelines = {item["id"]: item for item in new.get("reporting_pipelines", [])}
        removed = audit_protocol_identifiers(
            path, old_protocols, new_protocols, pipelines
        )
        approved_removals.extend(f"{citekey}__{item}" for item in sorted(removed))
        for protocol_id in sorted(set(old_protocols) & set(new_protocols)):
            rows.append(
                audit_protocol(
                    citekey,
                    old_protocols[protocol_id],
                    new_protocols[protocol_id],
                    evidence,
                    pipelines,
                )
            )
        for summary in old.get("summaries", []):
            old_summaries += 1
            migrated = pipelines.get(summary["id"])
            if migrated and migrated.get("inputs") == summary["inputs"]:
                new_summary_pipelines += 1
            else:
                key = (citekey, summary["id"])
                reason = APPROVED_SUMMARY_REVISIONS.get(key)
                if migrated and reason:
                    revised_summary_pipelines.append((citekey, summary["id"], reason))
                else:
                    raise ValueError(
                        f"{path}: legacy summary {summary['id']!r} is missing or "
                        "has an unreviewed input change"
                    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    parity = Counter(row["mechanical_parity"] for row in rows)
    representations = Counter(row["representation_status"] for row in rows)
    code = Counter(row["code_review_outcome"] for row in rows)
    reporting = Counter(row["reporting_pipeline_status"] for row in rows)
    issue_rows = [row for row in rows if row["issues"]]
    adjudications = load_adjudications(rows)
    adjudication_counts = Counter(item["adjudication"] for item in adjudications)
    report = [
        "# Ontology v3 migration audit",
        "",
        f"Baseline: `{BASELINE_REF}`. Current ontology: v3.0.",
        "",
        "This audit covers every AtomicProtocol and verifies lossless migration of",
        "identifiers, contexts, metric identity, equivalence family, evidence, confidence,",
        "population/space outputs, feature selection, weighting, reference construction,",
        "code-evidence outcome, and reporting-pipeline transfer.",
        "",
        f"- AtomicProtocols audited: **{len(rows)}**",
        f"- Reviewed atomic removals preserved as reporting pipelines: **{len(approved_removals)}**",
        f"- Mechanical parity: **{parity['pass']} pass**, **{parity['review']} differ from baseline**",
        f"- Migration differences manually adjudicated: **{len(adjudications)}/{len(issue_rows)}**",
        f"- Adjudication outcomes: `{dict(adjudication_counts)}`",
        f"- Representation completeness: `{dict(representations)}`",
        f"- Code review outcomes: `{dict(code)}`",
        f"- Reporting outcomes: `{dict(reporting)}`",
        f"- Legacy summaries preserved exactly as reporting pipelines: **{new_summary_pipelines}/{old_summaries}**",
        f"- Source-backed summary revisions: **{len(revised_summary_pipelines)}**",
        "",
        "`partial` representation construction is deliberate: v2 stored one normalization",
        "description per paper, so v3 does not claim protocol-level completeness until the",
        "paper/code evidence establishes it. `unknown` is used when no preprocessing",
        "construction was recoverable. Exact source wording remains in each block's",
        "details and evidence links.",
    ]
    if approved_removals:
        report.extend(
            [
                "## Reviewed atomic removals",
                "",
                *[
                    f"- `{protocol_id}`: preserved as a reporting pipeline over current atomic inputs"
                    for protocol_id in approved_removals
                ],
                "",
            ]
        )
    if revised_summary_pipelines:
        report.extend(
            [
                "## Reviewed summary revisions",
                "",
                *[
                    f"- `{citekey}__{summary_id}`: {reason}"
                    for citekey, summary_id, reason in revised_summary_pipelines
                ],
                "",
            ]
        )
    report.extend(["## Migration-difference adjudication", ""])
    if adjudications:
        report.extend(
            [
                "Every mechanically different row has been reviewed against the current",
                "canonical YAML, source-audit ledgers, correction reports, and primary",
                "source or immutable code evidence. The row-level rationales are retained in",
                "`ontology_reviews/migration_parity_adjudication.csv`; batch reports retain",
                "paper-group summaries and validation details.",
                "",
                f"- Intentional source-backed differences: **{adjudication_counts['intentional_source_backed']}**",
                f"- Explicit unresolved source limitations: **{adjudication_counts['unresolved_source_limitation']}**",
                f"- Additional canonical corrections made during parity adjudication: **{adjudication_counts['corrected_now']}**",
            ]
        )
    elif issue_rows:
        report.extend(
            f"- `{row['protocol_id']}`: {row['issues']}" for row in issue_rows
        )
    else:
        report.append("None.")
    REPORT.write_text("\n".join(report) + "\n")
    print(
        f"Audited {len(rows)} protocols: {parity['pass']} pass, "
        f"{parity['review']} migration differences; "
        f"{len(adjudications)} manually adjudicated"
    )


if __name__ == "__main__":
    main()
