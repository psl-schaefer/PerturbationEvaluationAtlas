"""Tests for the perturbation_discrimination cross-perturbation ontology and corpus coverage."""

from __future__ import annotations

import csv
from pathlib import Path
import unittest

import yaml

from database.build import (
    CROSS_PERTURBATION_GROUPS,
    V3_DISCRIMINATION_CANDIDATE_POOLS,
    V3_DISCRIMINATION_DISTANCE_METRICS,
    V3_DISCRIMINATION_METRICS,
    V3_DISCRIMINATION_RANK_DENOMINATORS,
    V3_DISCRIMINATION_TIE_HANDLINGS,
    v3_load_registries,
    v3_matrix_column,
    v3_validate_perturbation_discrimination,
    v3_validate_protocol,
)


ROOT = Path(__file__).resolve().parents[2]
RECORDS_DIR = ROOT / "database" / "records"
PROTOCOLS_CSV = ROOT / "data" / "protocols.csv"

EVIDENCE_BY_ID = {
    "paper_def": {"id": "paper_def", "source_type": "paper"},
    "code_eval": {"id": "code_eval", "source_type": "code"},
}


def make_discrimination_protocol(
    *,
    metric_canonical: str = "perturbation_discrimination_score",
    ranking_equivalence_family: str = "transposed-retrieval-rank-MAE",
    cross_perturbation_group: str | None = "perturbation_discrimination",
    cross_perturbation_method: str | None = "predicted_query_rank",
    perturbation_discrimination: dict | None = None,
    include_pd_key: bool = True,
) -> dict:
    protocol: dict = {
        "id": "example_pds",
        "contexts": ["ctx"],
        "observed_representation": {
            "input_state": {
                "population": "SC",
                "space": "GEX",
                "expression_scale": "log_expression",
            },
            "steps": [],
            "output": {"population": "PBULK", "space": "GEX"},
            "pipeline_completeness": "complete",
        },
        "predicted_representation": {
            "input_state": {
                "population": "SC",
                "space": "GEX",
                "expression_scale": "log_expression",
            },
            "steps": [],
            "output": {"population": "PBULK", "space": "GEX"},
            "pipeline_completeness": "complete",
        },
        "comparison_features": {
            "feature_set": "All",
            "target_gene_policy": {
                "policy": "ordinary",
                "confidence": "code_backed",
                "evidence": ["code_eval"],
                "details": "All aligned genes are scored uniformly.",
            },
        },
        "feature_weighting": {"weighting": "uniform"},
        "metric_family": "centroid",
        "metric_reported": "Perturbation Discrimination Score",
        "metric_canonical": metric_canonical,
        "ranking_equivalence_family": ranking_equivalence_family,
        "comparison_axis": (
            "across_conditions"
            if cross_perturbation_group is not None
            else "across_features_per_condition"
        ),
        "reference_population": "control",
        "reference_construction": {
            "matching_policy": "matched",
            "matching_factors": ["cell_line"],
            "pairing": "shared_observed",
            "confidence": "code_backed",
            "evidence": ["code_eval"],
            "details": "Cell-line-matched observed control mean shared across sides.",
        },
        "code_review": {
            "outcome": "code_evidence_linked",
            "evidence": ["code_eval"],
            "details": "Verified in pinned code.",
        },
        "evidence": ["paper_def", "code_eval"],
        "confidence": "code_backed",
    }
    if cross_perturbation_group is not None:
        protocol["cross_perturbation_group"] = cross_perturbation_group
    if cross_perturbation_method is not None:
        protocol["cross_perturbation_method"] = cross_perturbation_method
    if include_pd_key:
        protocol["perturbation_discrimination"] = (
            perturbation_discrimination
            if perturbation_discrimination is not None
            else {
                "distance_metric": "l1",
                "candidate_pool": "held_out_only",
                "tie_handling": "index_order",
                "rank_denominator": "n",
            }
        )
    return protocol


class PerturbationDiscriminationValidationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.metrics, cls.equivalences = v3_load_registries()

    def test_group_renamed_from_identity_matching(self) -> None:
        self.assertIn("perturbation_discrimination", CROSS_PERTURBATION_GROUPS)
        self.assertNotIn("identity_matching", CROSS_PERTURBATION_GROUPS)

    def test_required_on_perturbation_discrimination_and_forbidden_elsewhere(self) -> None:
        missing = make_discrimination_protocol(include_pd_key=False)
        with self.assertRaisesRegex(ValueError, "requires top-level perturbation_discrimination"):
            v3_validate_perturbation_discrimination(missing, path=Path("example.yaml"))

        unexpected = make_discrimination_protocol(
            metric_canonical="mse",
            ranking_equivalence_family="squared-error",
            cross_perturbation_group=None,
            cross_perturbation_method=None,
            include_pd_key=True,
        )
        with self.assertRaisesRegex(ValueError, "cannot set perturbation_discrimination"):
            v3_validate_perturbation_discrimination(unexpected, path=Path("example.yaml"))

    def test_valid_protocol_passes_full_v3_validation(self) -> None:
        proto = make_discrimination_protocol()
        v3_validate_protocol(
            proto,
            path=Path("example.yaml"),
            context_ids={"ctx"},
            evidence_ids=set(EVIDENCE_BY_ID),
            metrics=self.metrics,
            equivalences=self.equivalences,
            evidence_by_id=EVIDENCE_BY_ID,
        )

    def test_rejects_inconsistent_distance_metric_or_rank_denominator(self) -> None:
        bad_distance = make_discrimination_protocol(
            ranking_equivalence_family="transposed-retrieval-rank-cosine",
            perturbation_discrimination={
                "distance_metric": "l1",
                "candidate_pool": "held_out_only",
                "tie_handling": "index_order",
                "rank_denominator": "n",
            },
        )
        with self.assertRaisesRegex(ValueError, "conflicts with ranking_equivalence_family"):
            v3_validate_perturbation_discrimination(bad_distance, path=Path("example.yaml"))

        bad_pds_denom = make_discrimination_protocol(
            perturbation_discrimination={
                "distance_metric": "l1",
                "candidate_pool": "held_out_only",
                "tie_handling": "index_order",
                "rank_denominator": "not_applicable",
            },
        )
        with self.assertRaisesRegex(ValueError, "cannot set rank_denominator='not_applicable'"):
            v3_validate_perturbation_discrimination(bad_pds_denom, path=Path("example.yaml"))

        bad_topk_denom = make_discrimination_protocol(
            metric_canonical="topk_retrieval_accuracy",
            ranking_equivalence_family="transposed-retrieval-top1-cosine",
            perturbation_discrimination={
                "distance_metric": "cosine",
                "candidate_pool": "held_out_only",
                "tie_handling": "midrank",
                "rank_denominator": "n",
            },
        )
        with self.assertRaisesRegex(ValueError, "requires rank_denominator='not_applicable'"):
            v3_validate_perturbation_discrimination(bad_topk_denom, path=Path("example.yaml"))

    def test_other_requires_non_empty_details(self) -> None:
        no_details = make_discrimination_protocol(
            perturbation_discrimination={
                "distance_metric": "l1",
                "candidate_pool": "other",
                "tie_handling": "strict",
                "rank_denominator": "n_minus_1",
            },
        )
        with self.assertRaisesRegex(ValueError, "controlled value 'other' requires details"):
            v3_validate_perturbation_discrimination(no_details, path=Path("example.yaml"))

    def test_subblock_does_not_split_coarse_matrix_column(self) -> None:
        a = make_discrimination_protocol(
            ranking_equivalence_family="transposed-retrieval-rank-MSE",
            perturbation_discrimination={
                "distance_metric": "euclidean",
                "candidate_pool": "held_out_only",
                "tie_handling": "strict",
                "rank_denominator": "n_minus_1",
            },
        )
        b = make_discrimination_protocol(
            ranking_equivalence_family="transposed-retrieval-rank-MSE",
            perturbation_discrimination={
                "distance_metric": "mse",
                "candidate_pool": "cross_context_pooled",
                "tie_handling": "midrank",
                "rank_denominator": "n",
            },
        )
        metric = self.metrics["perturbation_discrimination_score"]
        self.assertEqual(v3_matrix_column(a, metric), v3_matrix_column(b, metric))
        self.assertTrue(v3_matrix_column(a, metric).endswith("__perturbation_discrimination"))


class PerturbationDiscriminationCorpusTests(unittest.TestCase):
    def test_corpus_has_no_identity_matching_and_all_discrimination_protocols_have_subblocks(self) -> None:
        disc_protocols = []
        for path in sorted(RECORDS_DIR.glob("*.yaml")):
            doc = yaml.safe_load(path.read_text(encoding="utf-8"))
            citekey = doc["paper"]["citekey"]
            for proto in doc.get("protocols", []):
                group = proto.get("cross_perturbation_group")
                self.assertNotEqual(group, "identity_matching", f"Stale group in {citekey}__{proto['id']}")
                if group == "perturbation_discrimination":
                    disc_protocols.append((citekey, proto))
                    self.assertIn(proto["metric_canonical"], V3_DISCRIMINATION_METRICS)
                    pd = proto.get("perturbation_discrimination")
                    self.assertIsInstance(pd, dict)
                    self.assertIn(pd["distance_metric"], V3_DISCRIMINATION_DISTANCE_METRICS)
                    self.assertIn(pd["candidate_pool"], V3_DISCRIMINATION_CANDIDATE_POOLS)
                    self.assertIn(pd["tie_handling"], V3_DISCRIMINATION_TIE_HANDLINGS)
                    self.assertIn(pd["rank_denominator"], V3_DISCRIMINATION_RANK_DENOMINATORS)
                else:
                    self.assertNotIn("perturbation_discrimination", proto)

        self.assertEqual(len(disc_protocols), 105)

    def test_weicapra_median_rank_has_dedicated_mse_median_family(self) -> None:
        doc = yaml.safe_load(
            (RECORDS_DIR / "weiCAPRAPredictsSinglecell2026.yaml").read_text(encoding="utf-8")
        )
        protos = {p["id"]: p for p in doc["protocols"]}
        median = protos["centroid_median_rank"]
        self.assertEqual(median["metric_canonical"], "retrieval_median_rank")
        self.assertEqual(
            median["ranking_equivalence_family"], "transposed-retrieval-median-rank-MSE"
        )
        self.assertEqual(median["perturbation_discrimination"]["rank_denominator"], "not_applicable")

    def test_protocols_csv_exports_discrimination_columns(self) -> None:
        with PROTOCOLS_CSV.open(newline="", encoding="utf-8") as handle:
            rows = list(csv.DictReader(handle))
        disc_rows = [r for r in rows if r["cross_perturbation_group"] == "perturbation_discrimination"]
        self.assertEqual(len(disc_rows), 105)
        for row in disc_rows:
            self.assertTrue(row["discrimination_distance_metric"])
            self.assertTrue(row["discrimination_candidate_pool"])
            self.assertTrue(row["discrimination_tie_handling"])
            self.assertTrue(row["discrimination_rank_denominator"])
        non_disc_rows = [r for r in rows if r["cross_perturbation_group"] != "perturbation_discrimination"]
        for row in non_disc_rows:
            self.assertEqual(row["discrimination_distance_metric"], "")
            self.assertEqual(row["discrimination_candidate_pool"], "")
            self.assertEqual(row["discrimination_tie_handling"], "")
            self.assertEqual(row["discrimination_rank_denominator"], "")


if __name__ == "__main__":
    unittest.main()
