"""Public-data path sanitization tests."""

import unittest

from tools.build_public_data import (
    PUBLIC_TABLE_FIELDS,
    TABLES,
    fallback_repository_url,
    sanitize_public,
    scan_private,
)


class PublicDataTests(unittest.TestCase):
    def test_sanitize_public_redacts_posix_and_windows_user_paths(self) -> None:
        value = {
            "excerpt": 'H5AD="/home/example/private/data.h5ad"',
            "other": r"C:\Users\example\private\data.h5ad",
            "url": "https://example.org/home/index.html",
        }

        sanitized = sanitize_public(value)

        self.assertEqual(sanitized["excerpt"], 'H5AD="<redacted-local-path>"')
        self.assertEqual(sanitized["other"], "<redacted-local-path>")
        self.assertEqual(sanitized["url"], value["url"])
        self.assertEqual(scan_private(sanitized), [])

    def test_public_export_includes_reporting_pipelines_and_policy_details(self) -> None:
        self.assertEqual(TABLES["reporting_pipelines.csv"], "reporting_pipelines.json")
        self.assertIn("reference_matching_policy", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("reference_matching_factors", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("reference_pairing", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("reference_sampling", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("reference_sample_size", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("reference_construction_confidence", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("reference_construction_evidence_ids", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("reference_construction_unresolved_reason", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("target_policy_exclusion_stage", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("target_policy_backfill", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("target_policy_details", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("cell_sample_size_policy", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("cell_sample_size_n", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("cell_sample_size_equal_guaranteed", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("comparison_axis", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("discrimination_distance_metric", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("discrimination_candidate_pool", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("discrimination_tie_handling", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("discrimination_rank_denominator", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("discrimination_details", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("weight_transform", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("code_review_has_discrepancy", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("code_review_discrepancy_kinds", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("code_review_discrepancy_ranking_impact", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("code_review_discrepancy_evidence_ids", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("code_review_discrepancy_summary", PUBLIC_TABLE_FIELDS["protocols.csv"])
        self.assertIn("subset_details", PUBLIC_TABLE_FIELDS["protocol_contexts.csv"])
        self.assertIn("intervention_mechanisms", PUBLIC_TABLE_FIELDS["protocol_contexts.csv"])
        self.assertIn("intervention_mechanism_compositions", PUBLIC_TABLE_FIELDS["protocol_contexts.csv"])
        self.assertNotIn("subset_ids", PUBLIC_TABLE_FIELDS["protocol_contexts.csv"])
        self.assertNotIn("additional_subset_details", PUBLIC_TABLE_FIELDS["protocol_contexts.csv"])

    def test_fallback_repository_url_extracts_from_code_evidence(self) -> None:
        record = {
            "evidence": [
                {"source_type": "paper", "source_url": "https://doi.org/10.1234/example"},
                {
                    "source_type": "code",
                    "permalink": "https://github.com/snap-stanford/GEARS/blob/abc123/gears/utils.py#L1-L10",
                },
            ]
        }
        self.assertEqual(fallback_repository_url(record), "https://github.com/snap-stanford/GEARS")


if __name__ == "__main__":
    unittest.main()
