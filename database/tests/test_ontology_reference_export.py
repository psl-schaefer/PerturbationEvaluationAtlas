"""Tests verifying public/data/ontology_reference.json stays synced with schema sources."""

from __future__ import annotations

import json
from pathlib import Path
import unittest

import yaml

from database import build as db_build
from tools.build_public_data import scan_private


ROOT = Path(__file__).resolve().parents[2]
ONTOLOGY_REF_PATH = ROOT / "public" / "data" / "ontology_reference.json"


class OntologyReferenceExportTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.data = json.loads(ONTOLOGY_REF_PATH.read_text(encoding="utf-8"))
        cls.metric_registry = yaml.safe_load(
            (ROOT / "database" / "metric_registry.yaml").read_text(encoding="utf-8")
        )["metrics"]
        cls.eq_registry = yaml.safe_load(
            (ROOT / "database" / "ranking_equivalence_registry.yaml").read_text(
                encoding="utf-8"
            )
        )["ranking_equivalence_families"]

    def test_no_private_paths_in_export(self) -> None:
        self.assertEqual(scan_private(self.data), [])

    def test_controlled_vocabularies_match_database_build(self) -> None:
        by_id = {v["id"]: {t["value"] for t in v["values"]} for v in self.data["vocabularies"]}
        expected = {
            "record_type": set(db_build.V3_RECORD_TYPES),
            "role": set(db_build.V3_ROLES),
            "population": set(db_build.POPULATIONS),
            "space": set(db_build.SPACES),
            "expression_scale": set(db_build.V3_EXPRESSION_SCALES),
            "input_reference_population": set(db_build.V3_INPUT_REFERENCE_POPULATIONS),
            "representation_operation": set(db_build.V3_REPRESENTATION_OPERATIONS),
            "normalization_target_strategy": set(db_build.V3_NORMALIZE_COUNTS_TARGET_STRATEGIES),
            "embed_method": set(db_build.V3_EMBED_METHODS),
            "embed_fit_scope": set(db_build.V3_EMBED_FIT_SCOPES),
            "reference_population": set(db_build.REFERENCE_BASES),
            "reference_matching_policy": set(db_build.V3_REFERENCE_MATCHING_POLICIES),
            "reference_matching_factors": set(db_build.V3_REFERENCE_MATCHING_FACTORS),
            "reference_pairing": set(db_build.V3_REFERENCE_PAIRINGS),
            "reference_sampling": set(db_build.V3_REFERENCE_SAMPLINGS),
            "feature_set": set(db_build.V3_FEATURE_SETS),
            "feature_k_bin": set(db_build.FEATURE_K_BINS),
            "target_gene_policy": set(db_build.V3_TARGET_GENE_POLICIES),
            "target_policy_exclusion_stage": set(db_build.V3_TARGET_EXCLUSION_STAGES),
            "target_policy_backfill": set(db_build.V3_TARGET_POLICY_BACKFILL),
            "cell_sample_size_policy": set(db_build.V3_CELL_SAMPLE_SIZE_POLICIES),
            "weighting": set(db_build.V3_WEIGHTINGS),
            "metric_family": set(db_build.METRIC_FAMILIES),
            "de_evaluated_object": set(db_build.V3_DE_OBJECTS),
            "de_method": set(db_build.V3_DE_METHODS),
            "de_multiple_testing": set(db_build.V3_DE_MULTIPLE_TESTING),
            "de_evidence_basis": set(db_build.V3_DE_EVIDENCE_BASES),
            "comparison_axis": set(db_build.V3_COMPARISON_AXES),
            "cross_perturbation_group": set(db_build.CROSS_PERTURBATION_GROUPS),
            "discrimination_distance_metric": set(db_build.V3_DISCRIMINATION_DISTANCE_METRICS),
            "discrimination_candidate_pool": set(db_build.V3_DISCRIMINATION_CANDIDATE_POOLS),
            "discrimination_tie_handling": set(db_build.V3_DISCRIMINATION_TIE_HANDLINGS),
            "discrimination_rank_denominator": set(db_build.V3_DISCRIMINATION_RANK_DENOMINATORS),
            "intervention_component_kind": set(db_build.INTERVENTION_COMPONENT_KINDS),
            "intervention_mechanism": set(db_build.INTERVENTION_MECHANISMS),
            "target_context_data": set(db_build.TARGET_CONTEXT_DATA_VALUES),
            "subset_scope": set(db_build.SUBSET_SCOPES),
            "evaluation_sampling": set(db_build.EVALUATION_SAMPLING),
            "ordered_axis_generalization": set(db_build.ORDERED_AXIS_GENERALIZATION),
            "reporting_status": set(db_build.V3_REPORTING_STATUSES),
            "post_metric_operation": set(db_build.POST_METRIC_OPERATIONS),
            "aggregation_unit": set(db_build.AGGREGATION_UNITS),
            "normalization_formula": set(db_build.NORMALIZATION_FORMULAS),
            "code_review_outcome": set(db_build.V3_CODE_REVIEW_OUTCOMES),
            "code_review_discrepancy_kinds": set(db_build.V3_DISCREPANCY_KINDS),
            "code_review_discrepancy_ranking_impact": set(db_build.V3_DISCREPANCY_RANKING_IMPACTS),
            "confidence": set(db_build.CONFIDENCE),
            "evidence_source_type": set(db_build.EVIDENCE_SOURCE_TYPES),
        }
        for vocab_id, expected_values in expected.items():
            self.assertIn(vocab_id, by_id, f"Missing vocabulary {vocab_id}")
            self.assertEqual(by_id[vocab_id], expected_values, f"Drift in {vocab_id}")

    def test_every_entity_field_and_band_vocabulary_link_resolves(self) -> None:
        vocab_ids = {v["id"] for v in self.data["vocabularies"]}
        for entity in self.data["entities"]:
            for field in entity["fields"]:
                if field.get("vocabulary_id"):
                    self.assertIn(field["vocabulary_id"], vocab_ids)
        for band in self.data["matrix_bands"]:
            if band.get("vocabulary_id"):
                self.assertIn(band["vocabulary_id"], vocab_ids)

    def test_metric_and_equivalence_registries_complete(self) -> None:
        hierarchy = self.data["metric_hierarchy"]
        exported_metrics = {m["id"] for m in hierarchy["canonical_metrics"]}
        expected_metrics = {m["id"] for m in self.metric_registry}
        self.assertEqual(exported_metrics, expected_metrics)

        exported_eqs = {f["id"] for f in hierarchy["ranking_equivalence_families"]}
        expected_eqs = {f["id"] for f in self.eq_registry}
        self.assertEqual(exported_eqs, expected_eqs)

        self.assertGreater(len(hierarchy["wide_display_families"]), 0)
        for metric in hierarchy["canonical_metrics"]:
            self.assertGreaterEqual(metric["protocol_count"], 0)
            self.assertGreaterEqual(metric["paper_count"], 0)

    def test_examples_populated(self) -> None:
        self.assertGreaterEqual(len(self.data["examples"]), 4)
        for example in self.data["examples"]:
            self.assertTrue(example["yaml_snippet"])
            self.assertTrue(example["atlas_link"].startswith("#/atlas?"))
            self.assertIn("population", example["matrix_bands"])
            self.assertIn("metric", example["matrix_bands"])


if __name__ == "__main__":
    unittest.main()
