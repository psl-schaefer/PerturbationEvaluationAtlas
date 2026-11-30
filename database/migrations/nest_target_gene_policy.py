#!/usr/bin/env python3
"""Migrate flat comparison_features.target_policy_* keys to a nested target_gene_policy object.

Usage:
    python database/migrations/nest_target_gene_policy.py           # dry-run (default)
    python database/migrations/nest_target_gene_policy.py --dry-run
    python database/migrations/nest_target_gene_policy.py --apply
"""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[2]
RECORDS_DIR = ROOT / "database" / "records"

LEGACY_FLAT_KEYS = (
    "target_policy_details",
    "target_policy_evidence",
    "target_policy_confidence",
    "target_policy_unresolved_reason",
)
NESTED_REQUIRED_KEYS = {"policy", "confidence", "evidence", "details"}
NESTED_ALLOWED_KEYS = NESTED_REQUIRED_KEYS | {"unresolved_reason"}


def migrate_comparison_features(
    features: dict[str, Any], *, label: str
) -> tuple[dict[str, Any], bool]:
    """Return (migrated_features, changed). Idempotent if already nested."""
    tgp = features.get("target_gene_policy")
    present_legacy = [k for k in LEGACY_FLAT_KEYS if k in features]

    if isinstance(tgp, dict):
        if present_legacy:
            raise ValueError(
                f"{label}: already nested target_gene_policy but still has legacy keys {present_legacy}"
            )
        missing = NESTED_REQUIRED_KEYS - set(tgp.keys())
        extra = set(tgp.keys()) - NESTED_ALLOWED_KEYS
        if missing or extra:
            raise ValueError(
                f"{label}: invalid nested target_gene_policy keys (missing={sorted(missing)}, extra={sorted(extra)})"
            )
        return features, False

    if not isinstance(tgp, str):
        raise ValueError(
            f"{label}: expected string or dict for target_gene_policy, got {type(tgp).__name__}"
        )

    for required in ("target_policy_details", "target_policy_evidence", "target_policy_confidence"):
        if required not in features:
            raise ValueError(f"{label}: missing required legacy key {required}")

    policy = tgp
    confidence = features["target_policy_confidence"]
    evidence = list(features["target_policy_evidence"])
    details = features["target_policy_details"]
    unresolved_raw = features.get("target_policy_unresolved_reason")
    unresolved = "" if unresolved_raw is None else str(unresolved_raw).strip()

    if policy == "unspecified":
        if not unresolved:
            raise ValueError(f"{label}: unspecified policy missing target_policy_unresolved_reason")
    else:
        if unresolved:
            raise ValueError(
                f"{label}: resolved policy {policy!r} has non-empty target_policy_unresolved_reason"
            )

    nested: dict[str, Any] = {
        "policy": policy,
        "confidence": confidence,
        "evidence": evidence,
        "details": details,
    }
    if policy == "unspecified":
        nested["unresolved_reason"] = unresolved_raw

    new_features: dict[str, Any] = {}
    for key, value in features.items():
        if key == "target_gene_policy":
            new_features["target_gene_policy"] = nested
        elif key in LEGACY_FLAT_KEYS:
            continue
        else:
            new_features[key] = value

    # Lossless verification of all 5 fields
    assert new_features["target_gene_policy"]["policy"] == policy, label
    assert new_features["target_gene_policy"]["confidence"] == confidence, label
    assert new_features["target_gene_policy"]["evidence"] == evidence, label
    assert new_features["target_gene_policy"]["details"] == details, label
    if policy == "unspecified":
        assert new_features["target_gene_policy"]["unresolved_reason"] == unresolved_raw, label
    else:
        assert "unresolved_reason" not in new_features["target_gene_policy"], label

    return new_features, True


def migrate_record_file(path: Path, *, apply: bool) -> tuple[int, int]:
    """Migrate a single YAML file. Returns (total_protocols, migrated_protocols)."""
    raw_text = path.read_text(encoding="utf-8")
    document = yaml.safe_load(raw_text)
    protocols = document.get("protocols") or []
    migrated_count = 0

    for protocol in protocols:
        label = f"{path.name}:{protocol.get('id')}"
        original_cf = protocol["comparison_features"]
        orig_snapshot = None
        if isinstance(original_cf.get("target_gene_policy"), str):
            orig_snapshot = (
                original_cf["target_gene_policy"],
                original_cf["target_policy_confidence"],
                list(original_cf["target_policy_evidence"]),
                original_cf["target_policy_details"],
                original_cf.get("target_policy_unresolved_reason"),
            )

        new_cf, changed = migrate_comparison_features(original_cf, label=label)
        if changed:
            protocol["comparison_features"] = new_cf
            migrated_count += 1

        if orig_snapshot is not None:
            tp = protocol["comparison_features"]["target_gene_policy"]
            expected_ur = orig_snapshot[4] if orig_snapshot[0] == "unspecified" else None
            actual_ur = tp.get("unresolved_reason")
            assert (
                tp["policy"],
                tp["confidence"],
                tp["evidence"],
                tp["details"],
                actual_ur,
            ) == (
                orig_snapshot[0],
                orig_snapshot[1],
                orig_snapshot[2],
                orig_snapshot[3],
                expected_ur,
            ), f"{label}: round-trip mismatch"

    if apply and migrated_count > 0:
        rendered = yaml.safe_dump(
            document,
            sort_keys=False,
            allow_unicode=True,
            width=110,
        )
        # Verify YAML round-trip parses identically before writing
        reparsed = yaml.safe_load(rendered)
        assert reparsed == document, f"{path.name}: YAML round-trip parse mismatch"
        path.write_text(rendered, encoding="utf-8")

    return len(protocols), migrated_count


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Nest comparison_features.target_policy_* fields into target_gene_policy."
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--dry-run",
        action="store_true",
        default=True,
        help="Validate and report what would change without writing files (default).",
    )
    mode.add_argument(
        "--apply",
        action="store_true",
        help="Write migrated YAML files in place.",
    )
    args = parser.parse_args()
    apply = bool(args.apply)

    record_paths = sorted(RECORDS_DIR.glob("*.yaml"))
    total_files = len(record_paths)
    changed_files = 0
    total_protocols = 0
    migrated_protocols = 0

    for path in record_paths:
        n_proto, n_migrated = migrate_record_file(path, apply=apply)
        total_protocols += n_proto
        migrated_protocols += n_migrated
        if n_migrated > 0:
            changed_files += 1

    action = "Applied" if apply else "Dry-run"
    print(
        f"{action}: scanned {total_files} files ({total_protocols} protocols); "
        f"{migrated_protocols} protocols across {changed_files} files "
        f"{'migrated' if apply else 'would be migrated'}."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
