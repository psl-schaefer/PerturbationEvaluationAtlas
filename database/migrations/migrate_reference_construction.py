#!/usr/bin/env python3
"""Migrate legacy reference_details and component_perturbations to structured reference_construction.

Usage:
    python database/migrations/migrate_reference_construction.py           # dry-run (default)
    python database/migrations/migrate_reference_construction.py --dry-run
    python database/migrations/migrate_reference_construction.py --apply
"""

from __future__ import annotations

import argparse
from collections import Counter
from pathlib import Path
import re
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[2]
RECORDS_DIR = ROOT / "database" / "records"

# Canonical order for matching_factors lists.
FACTOR_ORDER = (
    "batch",
    "plate",
    "replicate",
    "cell_line",
    "cell_type",
    "donor",
    "timepoint",
    "cell_level",
    "other",
)

# Explicit upstream reference_population corrections verified during schema design.
PROTOCOL_RP_OVERRIDES: dict[tuple[str, str], str] = {
    ("scArchon", "squared_pearson_top20_de"): "none",
    ("scArchon", "squared_pearson_top100_de"): "none",
    ("strand", "delta_pearson_absolute"): "control",
}


def _rename_component_perturbations(obj: Any) -> bool:
    """Recursively rename 'component_perturbations' -> 'additive_single_perturbations' in reference_population fields."""
    changed = False
    if isinstance(obj, dict):
        for key, value in list(obj.items()):
            if key == "reference_population" and value == "component_perturbations":
                obj[key] = "additive_single_perturbations"
                changed = True
            elif _rename_component_perturbations(value):
                changed = True
    elif isinstance(obj, list):
        for item in obj:
            if _rename_component_perturbations(item):
                changed = True
    return changed


def _strip_reference_scope(protocol: dict[str, Any]) -> bool:
    changed = False
    for side in ("observed_representation", "predicted_representation"):
        for step in protocol[side].get("steps") or []:
            if step.get("operation") == "subtract_reference" and "reference_scope" in step:
                del step["reference_scope"]
                changed = True
    return changed


def _get_sub_steps(rep: dict[str, Any]) -> list[dict[str, Any]]:
    return [
        s for s in (rep.get("steps") or [])
        if isinstance(s, dict) and s.get("operation") == "subtract_reference"
    ]


def _extract_matching(
    citekey: str,
    protocol: dict[str, Any],
    rd: str,
    obs_sub: list[dict[str, Any]],
    pred_sub: list[dict[str, Any]],
) -> tuple[str, list[str]]:
    """Return (matching_policy, matching_factors). Conservative: never guess concrete factors."""
    text = " | ".join(
        part for part in [
            rd,
            *[str(s.get("details") or "") for s in obs_sub + pred_sub],
        ]
        if part.strip()
    )
    low = text.lower()

    # Explicitly documented unmatched / pooled across strata
    if citekey == "gandhiTahoex1ScalingPerturbationTrained2025" and protocol["id"] == "pearson_delta_across_plates":
        return "no_matching", []
    if citekey == "ruanTranscriptomeChromatinInformedPrediction2026" and protocol["id"] == "k562_full_pearson_delta":
        return "no_matching", []
    if "pooled without matching" in low:
        return "no_matching", []

    factors: list[str] = []

    # Technical strata
    if re.search(r"\bbatch-matched\b|\bbatch-\s*and\b|\bexperimental batch\b|\bcell line and batch\b", low):
        factors.append("batch")
    if re.search(r"\bplate-matched\b|\bsame-plate\b|\bsame plate\b|\bcontext,\s*plate\b|\bline and plate\b", low):
        if "does not specify matching by plate" not in low:
            factors.append("plate")
    if re.search(r"\bsame-replicate\b", low):
        factors.append("replicate")

    # Biological / experimental strata
    if re.search(
        r"\bcell line\b|\bcell-line\b|\bsame-line\b|\btarget-line\b|\btarget line\b|\bsame line\b|\bper line\b",
        low,
    ):
        # Avoid false trigger on "zero-shot cross-cell-line tasks" when describing task rather than matching
        if not (citekey == "molina2026" and "cross-cell-line" in low):
            factors.append("cell_line")
    if re.search(r"\bcell type\b|\bcell-type\b", low):
        factors.append("cell_type")
    if re.search(r"\bdonor\b|\bpatient-derived\b|\bpatient pseudobulks\b|\bgenotype-matched\b", low):
        factors.append("donor")
    if re.search(
        r"\btimepoint\b|\btreatment time\b|\b0-hour\b|\bpre-treatment\b|\btreatment-naive\b|\bplate,\s*and time\b|\bplate and time\b",
        low,
    ):
        factors.append("timepoint")

    # Cell-level pairing
    if re.search(
        r"optimal-transport-matched control cell|paired pre-perturbation control cell|one matched control cell sampled|500-control-cell pseudobulk matched to each perturbed target cell",
        low,
    ):
        factors.append("cell_level")

    # Documented non-standard matching factors
    if re.search(r"mosaic organoid libraries|cytokine-matched", low):
        factors.append("other")

    ordered = [f for f in FACTOR_ORDER if f in set(factors)]
    if ordered:
        return "matched", ordered
    return "unspecified", []


def _extract_pairing(
    citekey: str,
    protocol: dict[str, Any],
    rd: str,
    obs_sub: list[dict[str, Any]],
    pred_sub: list[dict[str, Any]],
) -> str:
    """Return controlled pairing value. Conservative: unknown/ambiguous -> 'unspecified'."""
    pid = protocol["id"]
    sub_text = " | ".join(
        str(s.get("details") or "") for s in obs_sub + pred_sub if s.get("details")
    )
    pred_rep_details = str(protocol["predicted_representation"].get("details") or "")
    all_text = " | ".join(part for part in (rd, sub_text) if part).lower()

    # Explicit unresolved / ambiguous pairing statements in curated text
    if any(
        phrase in all_text
        for phrase in (
            "does not resolve whether observed",
            "does not identify the exact control",
            "does not say whether identical",
            "exact pool for each side is unreported",
            "scoring reference or centering convention is unspecified",
            "exact construction is not reported",
        )
    ):
        return "unspecified"

    # Explicit Nicol-style disjoint observed control splits
    if (
        (citekey == "conciSinglecellPerturbationPrediction2026" and "disjoint half" in all_text)
        or citekey == "bendidiOCCAMImprovedSingleCell2026"
        or (citekey == "compass" and "disjoint random halves" in all_text)
        or (citekey == "annFlux" and "disjoint halves" in all_text)
        or (citekey == "liangSplitcontrolCriterionFewshot2026" and "independent b" in all_text)
        or (
            citekey == "sharmaHowFarCan2026"
            and "other control-half" in pred_rep_details.lower()
        )
    ):
        return "split_observed"

    # Explicit shared observed reference on both sides (including kawsar's shared 500-cell pool)
    if any(
        phrase in all_text
        for phrase in (
            "identical matched control cells for predicted and measured",
            "same condition-matched observed control mean is subtracted from predicted and observed",
            "observed condition-matched control pseudobulk used for both observed and generated",
            "measured context-specific non-targeting-control pseudobulk, used for both reference and submitted",
            "shared unperturbed pseudobulk",
            "shared non-targeting-control-cell mean",
            "observed and predicted profiles subtract the same observed control mean",
            "same hidden training-perturbation centroid subtracted from observed and predicted",
            "observed context-specific mean response over inert test proteins subtracted from both",
            "same disjoint 500-cell reference mean as the observed side",
            "same matched standardized non-targeting-control condition mean used for the observed",
            "same matched control pseudobulk mean used for the observed",
            "same observed non-targeting-control mean used for the observed",
            "same equal-weight observed training-effect mean used for the observed",
            "same equal-weight observed training-response mean used for the observed",
            "same screened-target-line perturbed mean as observed side",
            "same average observed training-perturbation centroid used on the observed",
            "same mean of 100 randomly sampled non-control training cells as on the observed",
            "subtract the same measured control centroid from prediction and observation",
            "subtract the observed control mean on both sides",
            "subtract the same, equally weighted centroid of the observed training-perturbation means on both sides",
            "use the same measured control expression mean on each side",
            "common measured control profile",
            "shared on both sides",
            "shared wilcoxon de pipeline",
        )
    ):
        return "shared_observed"
    if citekey == "kawsarTransferringCRISPRiKnockdown2026" and pid == "pearson_delta":
        return "shared_observed"

    # Explicit separate observed vs. model-predicted / synthetic / decoded reference
    if any(
        phrase in all_text
        for phrase in (
            "tested independently against their respective controls",
            "compared with their respective controls",
            "separate predicted and observed",
            "separate observed and predicted",
            "separately averaged observed and predicted controls",
            "independently processed observed and predicted",
            "synthetic controls generated from unperturbed prompt cells",
            "observed shifts use the observed control mean; predicted shifts use the model-predicted control steady state",
            "predicted effects use predicted control centroids, and observed effects use observed control centroids",
            "observed effects use same-state non-targeting control cells; predicted effects use predicted stimulated non-targeting control cells",
            "decoded pbs controls for predicted treated cells",
            "in-silico unperturbed states",
            "own predicted mean of the same inert proteins",
            "corresponding observed or predicted control mean",
            "original unperturbed dynamical system",
            "pred_ctrl_mean",
            "model prediction for the control condition",
            "matched predicted control mean",
            "calculated independently on each side",
            "mean of predicted replicate-averaged drug responses",
            "matched observed and predicted controls",
            "model-predicted control steady state",
        )
    ):
        return "separate_predicted"
    if citekey == "weiHowMuchCan2026" and "centered separately" in all_text:
        return "separate_predicted"

    # Observed-only reference application at scoring time:
    # 1. Precomputed control-referenced targets (no runtime subtraction on either side)
    obs_in_ref = (protocol["observed_representation"].get("input_state") or {}).get("reference_population")
    pred_in_ref = (protocol["predicted_representation"].get("input_state") or {}).get("reference_population")
    if (
        not obs_sub
        and not pred_sub
        and not protocol.get("de_definition")
        and obs_in_ref in {"control", "training_perturbations", "additive_single_perturbations"}
    ):
        return "observed_only"
    # 2. Metric denominator only (VirtualCellChallenge)
    if citekey == "VirtualCellChallenge" and pid == "expression_mse_sampling_corrected_ratio":
        return "observed_only"
    # 3. Observed-only DE labels / asymmetric DE truth
    if citekey == "SynthPert" or (citekey == "aligned" and pid == "data_consistency_macro_f1"):
        return "observed_only"
    if isinstance(protocol.get("de_definition"), dict) and protocol["de_definition"].get("applies_to") == "observed":
        return "observed_only"
    # 4. Observed subtracts reference while predicted outputs pre-centered deltas directly
    if (
        obs_sub
        and not pred_sub
        and not protocol.get("de_definition")
        and (
            pred_in_ref in {"control", "training_perturbations", "additive_single_perturbations"}
            or citekey in {
                "coleFoundationModelsImprove2026",
                "dynamo",
                "garm",
                "huangAmbiModBenchBenchmarkingGene2026",
                "hyperMap",
                "kalyginaWhereSimpleBaselines",
                "kaufmannBiologicalresponseCompoundRepresentation2026",
                "panGlobalCellstateGeneprogram2026",
                "perturbGraph",
                "perturbhd",
                "presage",
                "wentelerPertEvalscFMBenchmarkingSingleCell2024",
                "zhengTransferringDenseResponse2026",
            }
        )
    ):
        return "observed_only"

    return "unspecified"


def _extract_sampling(
    citekey: str,
    protocol: dict[str, Any],
    rd: str,
    obs_sub: list[dict[str, Any]],
) -> tuple[str | None, int | None]:
    """Return (sampling, sample_size) only when reference subsampling is explicitly documented."""
    pid = protocol["id"]
    text = " | ".join(
        part for part in [rd, *[str(s.get("details") or "") for s in obs_sub]]
        if part.strip()
    ).lower()

    if citekey == "liouGraphguidedFlowMatching2026" and "100 randomly" in text:
        return "fixed_count", 100
    if citekey == "cupaioliWhereSinglecellFoundation2026" and pid == "zero_shot_embedding_direction_fraction":
        return "fixed_count", 500
    if citekey == "kawsarTransferringCRISPRiKnockdown2026" and "500" in text and "control" in text:
        return "fixed_count", 500
    if citekey == "wentelerPertEvalscFMBenchmarkingSingleCell2024" and "500-control-cell" in text:
        return "fixed_count", 500
    if citekey == "ruanTranscriptomeChromatinInformedPrediction2026" and pid == "k562_full_pearson_delta":
        return "fixed_count", 1024
    if citekey == "hasanajMultimodalBenchmarkingFoundation2025" and pid == "macro_f1_go_terms":
        return "fixed_count", 5000
    if citekey == "millerDeepLearningPerturbation2026" and "8,192 sampled" in text:
        return "fixed_count", 8192
    if citekey == "miaoCytoWavePerturbationCentricPretraining2026" and "one matched control cell sampled" in text:
        return "fixed_count", 1
    if citekey == "millerDeepLearningBasedGenetic2025" and rd.strip().lower() == "sampled controls":
        return "sampled_unspecified", None
    return None, None


def _select_evidence(
    protocol: dict[str, Any],
    obs_sub: list[dict[str, Any]],
    pred_sub: list[dict[str, Any]],
) -> list[str]:
    selected: list[str] = []
    for step in obs_sub + pred_sub:
        for eid in step.get("evidence") or []:
            if eid not in selected:
                selected.append(eid)
    if not selected:
        for eid in protocol.get("evidence") or []:
            if eid not in selected:
                selected.append(eid)
    return selected


def _has_pinned_code(evidence_ids: list[str], evidence_by_id: dict[str, dict[str, Any]]) -> bool:
    for eid in evidence_ids:
        item = evidence_by_id.get(eid)
        if (
            isinstance(item, dict)
            and item.get("source_type") == "code"
            and str(item.get("commit") or "").strip()
            and str(item.get("file_path") or "").strip()
        ):
            return True
    return False


def _build_details(
    rp: str,
    rd: str,
    obs_sub: list[dict[str, Any]],
    pred_sub: list[dict[str, Any]],
    matching_policy: str,
    pairing: str,
) -> str:
    if rd.strip():
        return rd.strip()
    obs_d = [str(s.get("details") or "").strip() for s in obs_sub if str(s.get("details") or "").strip()]
    pred_d = [str(s.get("details") or "").strip() for s in pred_sub if str(s.get("details") or "").strip()]
    if obs_d and pred_d and obs_d != pred_d:
        return f"Observed: {'; '.join(obs_d)}. Predicted: {'; '.join(pred_d)}."
    if obs_d:
        return "; ".join(obs_d)
    if pred_d:
        return "; ".join(pred_d)
    rp_label = rp.replace("_", " ")
    if matching_policy == "unspecified" or pairing == "unspecified":
        return f"Uses {rp_label} as the reference population; exact stratification factors and observed-versus-predicted pairing are not specified in the migrated protocol summary."
    return f"Uses {rp_label} as the reference population."


def _build_unresolved_reason(matching_policy: str, pairing: str, rd: str) -> str:
    missing: list[str] = []
    if matching_policy == "unspecified":
        missing.append("concrete control/reference matching factors")
    if pairing == "unspecified":
        missing.append("observed-versus-predicted reference pairing")
    missing_phrase = " and ".join(missing)
    if any(
        phrase in rd.lower()
        for phrase in (
            "does not resolve",
            "does not specify",
            "does not identify",
            "does not say",
            "unreported",
            "unspecified",
            "not reported",
        )
    ):
        return f"Reviewed source metadata do not establish {missing_phrase}: {rd.strip()}"
    return (
        f"Migrated protocol record does not yet explicitly establish {missing_phrase}; "
        "requires targeted paper/code audit to resolve."
    )


def migrate_protocol(
    citekey: str,
    protocol: dict[str, Any],
    evidence_by_id: dict[str, dict[str, Any]],
    stats: Counter[str],
) -> bool:
    changed = False

    # 1. Rename component_perturbations -> additive_single_perturbations everywhere inside protocol
    if _rename_component_perturbations(protocol):
        changed = True
        stats["renamed_additive_single_perturbations"] += 1

    # 2. Upstream reference_population fixes
    pid = protocol["id"]
    if citekey == "luoCrossmodalTransferEnables2026" and protocol["reference_population"] == "none":
        protocol["reference_population"] = "control"
        changed = True
        stats["fixed_luo_rp"] += 1
    elif (citekey, pid) in PROTOCOL_RP_OVERRIDES:
        target_rp = PROTOCOL_RP_OVERRIDES[(citekey, pid)]
        if protocol["reference_population"] != target_rp:
            protocol["reference_population"] = target_rp
            changed = True
            stats["fixed_override_rp"] += 1
        if citekey == "strand" and pid == "delta_pearson_absolute":
            for side in ("observed_representation", "predicted_representation"):
                for step in protocol[side].get("steps") or []:
                    if step.get("operation") == "subtract_reference" and step.get("reference_population") == "other":
                        step["reference_population"] = "control"
                        changed = True

    # 3. Strip undocumented reference_scope on subtract_reference steps
    if _strip_reference_scope(protocol):
        changed = True
        stats["stripped_reference_scope"] += 1

    # 4. Already migrated?
    if "reference_construction" in protocol and "reference_details" not in protocol:
        return changed

    rp = protocol["reference_population"]
    rd = str(protocol.pop("reference_details", None) or "").strip()

    if rp == "none":
        if "reference_construction" in protocol:
            del protocol["reference_construction"]
            changed = True
        if rd:
            changed = True
            stats["removed_none_reference_details"] += 1
        return changed

    obs_sub = _get_sub_steps(protocol["observed_representation"])
    pred_sub = _get_sub_steps(protocol["predicted_representation"])

    matching_policy, matching_factors = _extract_matching(citekey, protocol, rd, obs_sub, pred_sub)
    pairing = _extract_pairing(citekey, protocol, rd, obs_sub, pred_sub)
    sampling, sample_size = _extract_sampling(citekey, protocol, rd, obs_sub)
    rc_evidence = _select_evidence(protocol, obs_sub, pred_sub)
    details = _build_details(rp, rd, obs_sub, pred_sub, matching_policy, pairing)

    any_unspecified = matching_policy == "unspecified" or pairing == "unspecified"
    if any_unspecified:
        confidence = "uncertain"
    elif protocol.get("confidence") == "code_backed" and _has_pinned_code(rc_evidence, evidence_by_id):
        confidence = "code_backed"
    elif protocol.get("confidence") == "inferred":
        confidence = "inferred"
    else:
        confidence = "explicit"

    rc_block: dict[str, Any] = {
        "matching_policy": matching_policy,
    }
    if matching_policy == "matched":
        rc_block["matching_factors"] = matching_factors
    rc_block["pairing"] = pairing
    if sampling is not None:
        rc_block["sampling"] = sampling
        if sampling == "fixed_count":
            assert sample_size is not None
            rc_block["sample_size"] = sample_size
    rc_block["confidence"] = confidence
    rc_block["evidence"] = rc_evidence
    rc_block["details"] = details
    if any_unspecified:
        rc_block["unresolved_reason"] = _build_unresolved_reason(matching_policy, pairing, rd)

    # Insert reference_construction directly after reference_population
    new_protocol: dict[str, Any] = {}
    for key, value in protocol.items():
        new_protocol[key] = value
        if key == "reference_population":
            new_protocol["reference_construction"] = rc_block
    protocol.clear()
    protocol.update(new_protocol)

    stats["migrated_protocols"] += 1
    stats[f"matching:{matching_policy}"] += 1
    stats[f"pairing:{pairing}"] += 1
    if sampling:
        stats[f"sampling:{sampling}"] += 1
    stats[f"confidence:{confidence}"] += 1
    return True


def migrate_file(path: Path, *, apply: bool, stats: Counter[str]) -> bool:
    raw = path.read_text(encoding="utf-8")
    doc = yaml.safe_load(raw)
    citekey = doc["paper"]["citekey"]
    evidence_by_id = {item["id"]: item for item in (doc.get("evidence") or [])}
    file_changed = False

    for protocol in doc.get("protocols") or []:
        if migrate_protocol(citekey, protocol, evidence_by_id, stats):
            file_changed = True

    if apply and file_changed:
        rendered = yaml.safe_dump(
            doc,
            sort_keys=False,
            allow_unicode=True,
            width=110,
        )
        reparsed = yaml.safe_load(rendered)
        assert reparsed == doc, f"{path.name}: YAML round-trip parse mismatch"
        path.write_text(rendered, encoding="utf-8")

    return file_changed


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Migrate reference_details/component_perturbations to reference_construction."
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", default=True)
    mode.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    apply = bool(args.apply)

    stats: Counter[str] = Counter()
    changed_files = 0
    paths = sorted(RECORDS_DIR.glob("*.yaml"))
    for path in paths:
        if migrate_file(path, apply=apply, stats=stats):
            changed_files += 1

    action = "Applied" if apply else "Dry-run"
    print(f"{action}: scanned {len(paths)} files; {changed_files} files {'updated' if apply else 'would be updated'}.")
    for key, value in sorted(stats.items()):
        print(f"  {key}: {value}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
