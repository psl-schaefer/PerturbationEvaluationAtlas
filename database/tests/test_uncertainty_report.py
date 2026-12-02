"""Tests for the structured canonical uncertainty report."""

from pathlib import Path
import unittest

from database.build_uncertainties import (
    OUTPUT,
    load_catalog_uncertainties,
    render,
)


class UncertaintyReportTests(unittest.TestCase):
    def test_checked_in_report_matches_structured_state(self) -> None:
        self.assertEqual(OUTPUT.read_text(), render())

    def test_resolved_history_is_not_an_active_catalog_uncertainty(self) -> None:
        item_ids = {item["id"] for item in load_catalog_uncertainties()}
        self.assertEqual(
            item_ids,
            {
                "grnpfn_combination_screens_identity",
                "wfr_mfm_synthetic_perturbations_identity",
                "otf_identity",
                "vclmu_replogle_k562_panel",
                "stamp_k562_direct_capture_arm",
                "xatlas_provenance",
                "sciplex_gxe_work_link",
                "dcm_k562_processed_artifact",
                "broad_obesity_release_year",
            },
        )
        report = Path(OUTPUT).read_text()
        self.assertNotIn("Recently resolved by code audit", report)


if __name__ == "__main__":
    unittest.main()
