"""Focused tests for the v3 DE evidence-basis ontology migration."""

from pathlib import Path
import unittest

import yaml

from database.build import (
    V3_DE_EVIDENCE_BASES,
    v3_load_registries,
    v3_validate_de,
    v3_validate_feature_de_ranking_consistency,
    v3_validate_protocol,
)
from database.migrate_v3 import de_definition


ROOT = Path(__file__).resolve().parents[1]


class EvidenceBasisOntologyTests(unittest.TestCase):
    def test_compatible_coarse_and_detailed_ranking_bases(self) -> None:
        compatible_pairs = (
            ("significance", "test_statistic"),
            ("significance", "adjusted_p_value"),
            ("significance", "signed_score"),
            ("effect", "effect_size"),
            ("other", "unknown"),
        )
        for feature_basis, de_basis in compatible_pairs:
            with self.subTest(feature_basis=feature_basis, de_basis=de_basis):
                v3_validate_feature_de_ranking_consistency(
                    {
                        "feature_ranking_basis": feature_basis,
                        "de_definition": {"ranking_basis": de_basis},
                    },
                    path=Path("example.yaml"),
                    owner="example",
                )

    def test_conflicting_duplicated_ranking_bases_are_rejected(self) -> None:
        with self.assertRaisesRegex(
            ValueError, "conflicting duplicated ranking bases"
        ):
            v3_validate_feature_de_ranking_consistency(
                {
                    "feature_ranking_basis": "significance",
                    "de_definition": {"ranking_basis": "effect_size"},
                },
                path=Path("example.yaml"),
                owner="example",
            )

    def test_mixed_and_unknown_are_controlled_evidence_bases(self) -> None:
        self.assertLessEqual({"mixed", "unknown"}, V3_DE_EVIDENCE_BASES)
        for basis in ("mixed", "unknown"):
            v3_validate_de(
                {
                    "method": "unknown",
                    "reference_population": "control",
                    "multiple_testing": "unknown",
                    "evidence_basis": basis,
                    "evaluated_object": "binary_calls",
                    "thresholds": [],
                    "applies_to": "both",
                },
                path=Path("example.yaml"),
                owner="example",
            )

    def test_legacy_mixed_evidence_remains_mixed_in_v3_migration(self) -> None:
        migrated = de_definition(
            {
                "population": "DE",
                "de_evidence": "mixed",
                "de_object": "set",
                "feature_k": None,
                "feature_ranking": None,
                "details": None,
            },
            "control",
        )
        self.assertIsNotNone(migrated)
        self.assertEqual(migrated["evidence_basis"], "mixed")

    def test_no_evidence_basis_other_remains(self) -> None:
        found = set()
        for path in sorted((ROOT / "records").glob("*.yaml")):
            data = yaml.safe_load(path.read_text()) or {}
            for protocol in data.get("protocols", []):
                top = protocol.get("de_definition")
                if isinstance(top, dict) and top.get("evidence_basis") == "other":
                    found.add((path.name, protocol["id"], "protocol"))
                nested = (protocol.get("comparison_features") or {}).get("de_definition")
                if isinstance(nested, dict) and nested.get("evidence_basis") == "other":
                    found.add((path.name, protocol["id"], "comparison_features"))
        self.assertEqual(found, set())

    def test_top_level_de_definition_matches_de_protocol_identity(self) -> None:
        metrics, equivalences = v3_load_registries()
        de_def = {
            "method": "unknown",
            "reference_population": "control",
            "multiple_testing": "unknown",
            "evidence_basis": "effect_size",
            "evaluated_object": "continuous_evidence",
            "thresholds": [],
            "applies_to": "observed",
            "ranking_basis": "effect_size",
            "top_k": 20,
            "top_k_rule": "fixed",
        }
        base_rep = {
            "input_state": {"population": "PBULK", "space": "GEX", "expression_scale": "unknown"},
            "steps": [],
            "output": {"population": "PBULK", "space": "GEX"},
            "pipeline_completeness": "partial",
            "evidence": ["ev1"],
        }
        non_de_protocol = {
            "id": "pearson_top20_de",
            "contexts": ["ctx1"],
            "observed_representation": base_rep,
            "predicted_representation": base_rep,
            "comparison_features": {
                "feature_set": "DEG",
                "feature_ranking_basis": "effect",
                "k": 20,
                "de_definition": de_def,
                "target_gene_policy": {
                    "policy": "unspecified",
                    "confidence": "uncertain",
                    "evidence": ["ev1"],
                    "details": "Unspecified.",
                    "unresolved_reason": "Not documented.",
                },
            },
            "feature_weighting": {"weighting": "uniform"},
            "metric_family": "centroid",
            "metric_reported": "Pearson top 20 DEG",
            "metric_canonical": "pearson",
            "ranking_equivalence_family": "pearson",
            "reference_population": "control",
            "code_review": {"outcome": "no_verifiable_code", "details": "No public code."},
            "evidence": ["ev1"],
            "confidence": "explicit",
        }
        v3_validate_protocol(
            non_de_protocol,
            path=Path("example.yaml"),
            context_ids={"ctx1"},
            evidence_ids={"ev1"},
            metrics=metrics,
            equivalences=equivalences,
        )
        with self.assertRaisesRegex(ValueError, "cannot set top-level de_definition"):
            v3_validate_protocol(
                {**non_de_protocol, "de_definition": de_def},
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )
        de_rep = {
            **base_rep,
            "output": {"population": "DE", "space": "GEX"},
        }
        de_protocol = {
            **non_de_protocol,
            "observed_representation": de_rep,
            "predicted_representation": de_rep,
            "metric_family": "differential_expression",
        }
        with self.assertRaisesRegex(ValueError, "requires top-level de_definition"):
            v3_validate_protocol(
                de_protocol,
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )

    def test_target_gene_policy_rejects_legacy_flat_keys_and_resolved_unresolved_reason(self) -> None:
        metrics, equivalences = v3_load_registries()
        base_rep = {
            "input_state": {
                "population": "PBULK",
                "space": "GEX",
                "expression_scale": "log_expression",
            },
            "steps": [],
            "output": {"population": "PBULK", "space": "GEX"},
            "pipeline_completeness": "partial",
            "evidence": ["ev1"],
        }
        base_protocol = {
            "id": "pearson_all",
            "contexts": ["ctx1"],
            "observed_representation": base_rep,
            "predicted_representation": base_rep,
            "comparison_features": {
                "feature_set": "All",
                "target_gene_policy": {
                    "policy": "ordinary",
                    "confidence": "explicit",
                    "evidence": ["ev1"],
                    "details": "All assayed genes scored without target filtering.",
                },
            },
            "feature_weighting": {"weighting": "uniform"},
            "metric_family": "centroid",
            "metric_reported": "Pearson",
            "metric_canonical": "pearson",
            "ranking_equivalence_family": "pearson",
            "reference_population": "control",
            "code_review": {"outcome": "no_verifiable_code", "details": "No public code."},
            "evidence": ["ev1"],
            "confidence": "explicit",
        }
        v3_validate_protocol(
            base_protocol,
            path=Path("example.yaml"),
            context_ids={"ctx1"},
            evidence_ids={"ev1"},
            metrics=metrics,
            equivalences=equivalences,
        )

        legacy_protocol = {
            **base_protocol,
            "comparison_features": {
                "feature_set": "All",
                "target_gene_policy": "ordinary",
                "target_policy_details": "All genes.",
                "target_policy_evidence": ["ev1"],
                "target_policy_confidence": "explicit",
            },
        }
        with self.assertRaisesRegex(ValueError, "legacy flat target policy keys"):
            v3_validate_protocol(
                legacy_protocol,
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )

        for bad_unresolved in (None, "", "Should not be present"):
            resolved_with_reason = {
                **base_protocol,
                "comparison_features": {
                    "feature_set": "All",
                    "target_gene_policy": {
                        "policy": "ordinary",
                        "confidence": "explicit",
                        "evidence": ["ev1"],
                        "details": "All genes.",
                        "unresolved_reason": bad_unresolved,
                    },
                },
            }
            with self.assertRaisesRegex(ValueError, "resolved target policy cannot have an unresolved reason"):
                v3_validate_protocol(
                    resolved_with_reason,
                    path=Path("example.yaml"),
                    context_ids={"ctx1"},
                    evidence_ids={"ev1"},
                    metrics=metrics,
                    equivalences=equivalences,
                )

    def test_target_gene_policy_exclusion_stage_and_backfill_validation(self) -> None:
        import csv
        import json

        metrics, equivalences = v3_load_registries()
        base_rep = {
            "input_state": {
                "population": "PBULK",
                "space": "GEX",
                "expression_scale": "log_expression",
            },
            "steps": [],
            "output": {"population": "PBULK", "space": "GEX"},
            "pipeline_completeness": "partial",
            "evidence": ["ev1"],
        }

        def make_protocol(features: dict) -> dict:
            return {
                "id": "pearson_test",
                "contexts": ["ctx1"],
                "observed_representation": base_rep,
                "predicted_representation": base_rep,
                "comparison_features": features,
                "feature_weighting": {"weighting": "uniform"},
                "metric_family": "centroid",
                "metric_reported": "Pearson",
                "metric_canonical": "pearson",
                "ranking_equivalence_family": "pearson",
                "reference_population": "control",
                "code_review": {"outcome": "no_verifiable_code", "details": "No public code."},
                "evidence": ["ev1"],
                "confidence": "explicit",
            }

        # Valid exclusion records
        for policy in ("exclude_own_target", "exclude_all_panel_targets"):
            v3_validate_protocol(
                make_protocol({
                    "feature_set": "HVG",
                    "k": 2000,
                    "target_gene_policy": {
                        "policy": policy,
                        "exclusion_stage": "after_feature_selection",
                        "backfill": "no",
                        "confidence": "code_backed",
                        "evidence": ["ev1"],
                        "details": "Targets removed after selecting 2,000 HVGs.",
                    },
                }),
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )

        # Valid feature_set=All without k uses not_applicable
        v3_validate_protocol(
            make_protocol({
                "feature_set": "All",
                "target_gene_policy": {
                    "policy": "exclude_own_target",
                    "exclusion_stage": "not_applicable",
                    "backfill": "not_applicable",
                    "confidence": "code_backed",
                    "evidence": ["ev1"],
                    "details": "All genes scored except the query target.",
                },
            }),
            path=Path("example.yaml"),
            context_ids={"ctx1"},
            evidence_ids={"ev1"},
            metrics=metrics,
            equivalences=equivalences,
        )

        # Missing exclusion_stage or backfill on exclusion policy
        with self.assertRaisesRegex(ValueError, "requires exclusion_stage"):
            v3_validate_protocol(
                make_protocol({
                    "feature_set": "HVG",
                    "k": 2000,
                    "target_gene_policy": {
                        "policy": "exclude_own_target",
                        "backfill": "no",
                        "confidence": "code_backed",
                        "evidence": ["ev1"],
                        "details": "Missing stage.",
                    },
                }),
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )
        with self.assertRaisesRegex(ValueError, "requires backfill"):
            v3_validate_protocol(
                make_protocol({
                    "feature_set": "HVG",
                    "k": 2000,
                    "target_gene_policy": {
                        "policy": "exclude_all_panel_targets",
                        "exclusion_stage": "before_feature_selection",
                        "confidence": "code_backed",
                        "evidence": ["ev1"],
                        "details": "Missing backfill.",
                    },
                }),
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )

        # Forbidden on non-exclusion policies
        for non_excl in ("ordinary", "force_include_target", "not_applicable", "unspecified"):
            tp = {
                "policy": non_excl,
                "exclusion_stage": "not_applicable",
                "backfill": "not_applicable",
                "confidence": "explicit",
                "evidence": [] if non_excl == "not_applicable" else ["ev1"],
                "details": "Test non-exclusion.",
            }
            if non_excl == "unspecified":
                tp["unresolved_reason"] = "Not documented."
            with self.assertRaisesRegex(ValueError, "cannot set exclusion_stage or backfill"):
                v3_validate_protocol(
                    make_protocol({"feature_set": "All", "target_gene_policy": tp}),
                    path=Path("example.yaml"),
                    context_ids={"ctx1"},
                    evidence_ids={"ev1"},
                    metrics=metrics,
                    equivalences=equivalences,
                )

        # Invalid enum values (including raw booleans for backfill)
        with self.assertRaisesRegex(ValueError, "invalid target_gene_policy exclusion_stage"):
            v3_validate_protocol(
                make_protocol({
                    "feature_set": "HVG",
                    "k": 2000,
                    "target_gene_policy": {
                        "policy": "exclude_own_target",
                        "exclusion_stage": "during_selection",
                        "backfill": "no",
                        "confidence": "code_backed",
                        "evidence": ["ev1"],
                        "details": "Invalid stage.",
                    },
                }),
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )
        for bad_backfill in (True, False, "maybe"):
            with self.assertRaisesRegex(ValueError, "invalid target_gene_policy backfill"):
                v3_validate_protocol(
                    make_protocol({
                        "feature_set": "HVG",
                        "k": 2000,
                        "target_gene_policy": {
                            "policy": "exclude_own_target",
                            "exclusion_stage": "after_feature_selection",
                            "backfill": bad_backfill,
                            "confidence": "code_backed",
                            "evidence": ["ev1"],
                            "details": "Invalid backfill.",
                        },
                    }),
                    path=Path("example.yaml"),
                    context_ids={"ctx1"},
                    evidence_ids={"ev1"},
                    metrics=metrics,
                    equivalences=equivalences,
                )

        # Consistency check: feature_set=All without k rejects selection stages and yes/no backfill
        with self.assertRaisesRegex(ValueError, "feature_set=All without k cannot have exclusion_stage"):
            v3_validate_protocol(
                make_protocol({
                    "feature_set": "All",
                    "target_gene_policy": {
                        "policy": "exclude_own_target",
                        "exclusion_stage": "after_feature_selection",
                        "backfill": "not_applicable",
                        "confidence": "code_backed",
                        "evidence": ["ev1"],
                        "details": "Inconsistent stage for All.",
                    },
                }),
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )
        with self.assertRaisesRegex(ValueError, "feature_set=All without k cannot have backfill"):
            v3_validate_protocol(
                make_protocol({
                    "feature_set": "All",
                    "target_gene_policy": {
                        "policy": "exclude_own_target",
                        "exclusion_stage": "not_applicable",
                        "backfill": "no",
                        "confidence": "code_backed",
                        "evidence": ["ev1"],
                        "details": "Inconsistent backfill for All.",
                    },
                }),
                path=Path("example.yaml"),
                context_ids={"ctx1"},
                evidence_ids={"ev1"},
                metrics=metrics,
                equivalences=equivalences,
            )

        # CSV and public JSON export round-trip check
        root = Path(__file__).resolve().parents[2]
        with (root / "data" / "protocols.csv").open(newline="", encoding="utf-8") as handle:
            csv_rows = {row["protocol_id"]: row for row in csv.DictReader(handle)}
        public_rows = {
            row["protocol_id"]: row
            for row in json.loads((root / "public" / "data" / "protocols.json").read_text(encoding="utf-8"))
        }
        expected_roundtrip = {
            "csendesBenchmarkingFoundationCell2025__pearson_control_top20_ttest_de_without_target": (
                "before_feature_selection", "yes"
            ),
            "scouter__normalized_mse_top20_de": ("after_feature_selection", "no"),
            "perturbQA__direction_macro_auroc": ("unknown", "unknown"),
            "VirtualCellChallenge__pds_cosine": ("not_applicable", "not_applicable"),
            "csendesBenchmarkingFoundationCell2025__pearson_control_top20_ttest_de": ("", ""),
        }
        for pid, (exp_stage, exp_backfill) in expected_roundtrip.items():
            self.assertEqual(csv_rows[pid]["target_policy_exclusion_stage"], exp_stage, pid)
            self.assertEqual(csv_rows[pid]["target_policy_backfill"], exp_backfill, pid)
            self.assertEqual(public_rows[pid]["target_policy_exclusion_stage"], exp_stage, pid)
            self.assertEqual(public_rows[pid]["target_policy_backfill"], exp_backfill, pid)
