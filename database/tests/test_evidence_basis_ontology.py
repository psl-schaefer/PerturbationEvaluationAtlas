"""Focused tests for the v3 DE evidence-basis ontology migration."""

from pathlib import Path
import unittest

import yaml

from database.build import (
    V3_DE_EVIDENCE_BASES,
    v3_validate_de,
    v3_validate_feature_de_ranking_consistency,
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
