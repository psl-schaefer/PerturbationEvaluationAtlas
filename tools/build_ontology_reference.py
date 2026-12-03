#!/usr/bin/env python3
"""Generate public/data/ontology_reference.json from canonical Atlas v4 sources."""

from __future__ import annotations

from collections import Counter, defaultdict
import json
from pathlib import Path
import sys
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from database import build as db_build  # noqa: E402


DATABASE = ROOT / "database"
CONTENT = ROOT / "content"


def _parse_json_cell(value: str) -> Any:
    text = (value or "").strip()
    if not text:
        return None
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return None


def _humanize_token(token: str) -> str:
    return token.replace("_", " ").replace("-", " ").strip().capitalize()


def _de_object_band(de_definition_raw: str, metric_family: str, population: str) -> str:
    if metric_family != "differential_expression" and population != "DE":
        return "N/A"
    parsed = _parse_json_cell(de_definition_raw)
    if not isinstance(parsed, dict):
        return "N/A"
    mapping = {
        "continuous_score": "DE score",
        "continuous_evidence": "DE score",
        "ranked_genes": "DE ranking",
        "top_k_set": "DEG set",
        "binary_calls": "DEG set",
        "signed_classes": "DEG direction",
    }
    return mapping.get(str(parsed.get("evaluated_object") or ""), "Pending evidence review")


def _wide_bands_for_protocol(row: dict[str, str]) -> dict[str, str]:
    feature_set = row.get("feature_set", "")
    if feature_set in ("DEG-effect", "DEG-significance"):
        feature_set = "DEG"
    target_policy = row.get("target_gene_policy", "")
    if not target_policy or target_policy == "unspecified":
        target_policy = "ordinary"
    space = row.get("space", "")
    if space == "FM":
        space = "NLE"
    weighting = row.get("weighting", "")
    weighting_band = (
        "uniform"
        if not weighting or weighting in ("uniform", "unspecified")
        else "weighted"
    )
    ref_pop = (row.get("reference_population") or "none").replace("_", " ").title()
    cross_group = row.get("cross_perturbation_group") or ""
    cross_band = cross_group.replace("_", " ").title() if cross_group else "Per condition"
    metric_family_labels = {
        "centroid": "Expression centroid",
        "marginal_distribution": "Marginal distribution",
        "joint_distribution": "Joint distribution",
        "differential_expression": "Differential expression",
        "composition": "Cell composition",
    }
    return {
        "population": row.get("population", ""),
        "metricFamily": metric_family_labels.get(row.get("metric_family", ""), "Other"),
        "metric": row.get("wide_display_family") or row.get("metric_canonical", ""),
        "space": space,
        "referencePopulation": ref_pop,
        "featureSet": feature_set,
        "size": "N/A" if feature_set == "All" else (row.get("feature_k_bin") or "N/A"),
        "targetPolicy": target_policy,
        "weighting": weighting_band,
        "deObject": _de_object_band(
            row.get("de_definition", ""),
            row.get("metric_family", ""),
            row.get("population", ""),
        ),
        "crossPerturbation": cross_band,
    }


def _collect_vocabulary_counts(
    papers: list[dict[str, Any]],
    datasets: list[dict[str, Any]],
    protocols: list[dict[str, str]],
    contexts: list[dict[str, str]],
    evidence: list[dict[str, str]],
    reporting_pipelines: list[dict[str, str]],
) -> dict[str, dict[str, tuple[int, int]]]:
    """Return {vocab_id: {term: (item_count, paper_count)}} across Atlas tables."""
    item_counts: dict[str, Counter[str]] = defaultdict(Counter)
    paper_sets: dict[str, dict[str, set[str]]] = defaultdict(lambda: defaultdict(set))

    def record(vocab_id: str, value: str, paper: str) -> None:
        if not value:
            return
        item_counts[vocab_id][value] += 1
        if paper:
            paper_sets[vocab_id][value].add(paper)

    for paper_item in papers:
        pkey = str(paper_item.get("paper") or "")
        pub_role = str(paper_item.get("publication_role") or "")
        if pub_role == "competition":
            record("record_type", "challenge", pkey)
            record("role", "independent_benchmark", pkey)
        elif pub_role == "model_release":
            record("record_type", "model_release", pkey)
            record("role", "model_release", pkey)
        elif pub_role == "benchmark_paper":
            record("record_type", "paper", pkey)
            record("role", "independent_benchmark", pkey)
        elif pub_role == "model_paper":
            record("record_type", "paper", pkey)
            record("role", "model_paper", pkey)

    for row in protocols:
        paper = row.get("paper", "")
        record("population", row.get("population", ""), paper)
        record("space", row.get("space", ""), paper)
        record("reference_population", row.get("reference_population", ""), paper)
        record("reference_matching_policy", row.get("reference_matching_policy", ""), paper)
        for factor in (row.get("reference_matching_factors") or "").split(";"):
            if factor.strip():
                record("reference_matching_factors", factor.strip(), paper)
        record("reference_pairing", row.get("reference_pairing", ""), paper)
        record("reference_sampling", row.get("reference_sampling", ""), paper)

        fset = row.get("feature_set", "")
        if fset in ("DEG-effect", "DEG-significance"):
            fset = "DEG"
        record("feature_set", fset, paper)
        if fset != "All" and row.get("feature_k_bin"):
            record("feature_k_bin", row["feature_k_bin"], paper)

        record("target_gene_policy", row.get("target_gene_policy", ""), paper)
        record("target_policy_exclusion_stage", row.get("target_policy_exclusion_stage", ""), paper)
        record("target_policy_backfill", row.get("target_policy_backfill", ""), paper)
        record("cell_sample_size_policy", row.get("cell_sample_size_policy", ""), paper)
        record("weighting", row.get("weighting", ""), paper)
        record("metric_family", row.get("metric_family", ""), paper)
        record("comparison_axis", row.get("comparison_axis", ""), paper)
        record("cross_perturbation_group", row.get("cross_perturbation_group", ""), paper)
        record("discrimination_distance_metric", row.get("discrimination_distance_metric", ""), paper)
        record("discrimination_candidate_pool", row.get("discrimination_candidate_pool", ""), paper)
        record("discrimination_tie_handling", row.get("discrimination_tie_handling", ""), paper)
        record("discrimination_rank_denominator", row.get("discrimination_rank_denominator", ""), paper)
        record("code_review_outcome", row.get("code_review_outcome", ""), paper)
        for kind in (row.get("code_review_discrepancy_kinds") or "").split(";"):
            if kind.strip():
                record("code_review_discrepancy_kinds", kind.strip(), paper)
        record(
            "code_review_discrepancy_ranking_impact",
            row.get("code_review_discrepancy_ranking_impact", ""),
            paper,
        )
        record("confidence", row.get("confidence", ""), paper)

        obs = _parse_json_cell(row.get("observed_representation", ""))
        pred = _parse_json_cell(row.get("predicted_representation", ""))
        if isinstance(obs, dict):
            input_state = obs.get("input_state")
            if isinstance(input_state, dict):
                record("expression_scale", str(input_state.get("expression_scale") or ""), paper)
            seen_ops: set[str] = set()
            seen_norm_targets: set[str] = set()
            for step in obs.get("steps") or []:
                if isinstance(step, dict) and step.get("operation"):
                    op = str(step["operation"])
                    if op not in seen_ops:
                        seen_ops.add(op)
                        record("representation_operation", op, paper)
                    if op == "normalize_counts" and isinstance(step.get("target"), dict):
                        strategy = str(step["target"].get("strategy") or "")
                        if strategy and strategy not in seen_norm_targets:
                            seen_norm_targets.add(strategy)
                            record("normalization_target_strategy", strategy, paper)

        seen_input_refs: set[str] = set()
        seen_embed_methods: set[str] = set()
        seen_embed_fit_scopes: set[str] = set()
        for rep_block in (obs, pred):
            if not isinstance(rep_block, dict):
                continue
            rep_input_state = rep_block.get("input_state")
            if isinstance(rep_input_state, dict):
                input_ref = str(rep_input_state.get("reference_population") or "none")
                if input_ref not in seen_input_refs:
                    seen_input_refs.add(input_ref)
                    record("input_reference_population", input_ref, paper)
            for step in rep_block.get("steps") or []:
                if isinstance(step, dict) and step.get("operation") == "embed":
                    embed_method = str(step.get("method") or "")
                    if embed_method and embed_method not in seen_embed_methods:
                        seen_embed_methods.add(embed_method)
                        record("embed_method", embed_method, paper)
                    fit_scope = str(step.get("fit_scope") or "")
                    if fit_scope and fit_scope not in seen_embed_fit_scopes:
                        seen_embed_fit_scopes.add(fit_scope)
                        record("embed_fit_scope", fit_scope, paper)

        de_def = _parse_json_cell(row.get("de_definition", ""))
        if isinstance(de_def, dict):
            record("de_evaluated_object", str(de_def.get("evaluated_object") or ""), paper)
            record("de_method", str(de_def.get("method") or ""), paper)
            record("de_multiple_testing", str(de_def.get("multiple_testing") or ""), paper)
            record("de_evidence_basis", str(de_def.get("evidence_basis") or ""), paper)

    for ctx in contexts:
        paper = ctx.get("paper", "")
        record("target_context_data", ctx.get("target_context_data", ""), paper)
        record("subset_scope", ctx.get("subset_scope", ""), paper)
        record("evaluation_sampling", ctx.get("evaluation_sampling", ""), paper)
        if ctx.get("dose_generalization"):
            record("ordered_axis_generalization", ctx["dose_generalization"], paper)
        if ctx.get("time_generalization"):
            record("ordered_axis_generalization", ctx["time_generalization"], paper)
        comps = _parse_json_cell(ctx.get("intervention_compositions", ""))
        if isinstance(comps, list):
            seen_kinds: set[str] = set()
            for comp in comps:
                if isinstance(comp, dict):
                    for kind in comp:
                        if kind not in seen_kinds:
                            seen_kinds.add(kind)
                            record("intervention_component_kind", str(kind), paper)
        for mech in (ctx.get("intervention_mechanisms") or "").split(";"):
            mech_val = mech.strip()
            if mech_val and paper:
                paper_sets["intervention_mechanism"][mech_val].add(paper)

    for ds in datasets:
        for mech in ds.get("intervention_mechanisms") or []:
            if mech:
                item_counts["intervention_mechanism"][str(mech)] += 1

    for pipe in reporting_pipelines:
        paper = pipe.get("paper", "")
        record("reporting_status", pipe.get("status", ""), paper)
        steps = _parse_json_cell(pipe.get("steps", ""))
        if isinstance(steps, list):
            seen_ops: set[str] = set()
            seen_units: set[str] = set()
            seen_formulas: set[str] = set()
            for step in steps:
                if not isinstance(step, dict):
                    continue
                op = str(step.get("operation") or "")
                if op and op not in seen_ops:
                    seen_ops.add(op)
                    record("post_metric_operation", op, paper)
                unit = str(step.get("unit") or "")
                if unit and unit not in seen_units:
                    seen_units.add(unit)
                    record("aggregation_unit", unit, paper)
                formula = str(step.get("formula") or "")
                if formula and formula not in seen_formulas:
                    seen_formulas.add(formula)
                    record("normalization_formula", formula, paper)

    for ev in evidence:
        paper = ev.get("paper", "")
        record("evidence_source_type", ev.get("source_type", ""), paper)

    result: dict[str, dict[str, tuple[int, int]]] = {}
    for vocab_id, counter in item_counts.items():
        result[vocab_id] = {
            term: (count, len(paper_sets[vocab_id][term]))
            for term, count in counter.items()
        }
    return result


def _canonical_enum_map() -> dict[str, list[str]]:
    """Map vocabulary IDs to their authoritative sets in database.build."""
    return {
        "record_type": ["paper", "challenge", "model_release"],
        "role": ["model_paper", "independent_benchmark", "model_release"],
        "population": ["PBULK", "SC", "DE", "COMP", "VAR"],
        "space": ["GEX", "PCA", "NLE", "FM", "BIO", "OTHER", "NR"],
        "expression_scale": [
            "counts",
            "linear_normalized_expression",
            "log_expression",
            "standardized_expression",
            "not_applicable",
            "other",
            "unknown",
        ],
        "input_reference_population": [
            "none",
            "control",
            "training_perturbations",
            "additive_single_perturbations",
            "other",
            "unknown",
        ],
        "representation_operation": sorted(db_build.V3_REPRESENTATION_OPERATIONS),
        "normalization_target_strategy": [
            "fixed",
            "median_input_total",
            "not_applicable",
            "unknown",
            "other",
        ],
        "embed_method": [
            "pca",
            "foundation_model",
            "nonlinear_latent",
            "gsea",
            "scanpy_score_genes",
            "waggr",
            "ora",
            "aucell",
            "mlm",
            "ulm",
            "gsva",
            "viper",
            "zscore",
            "consensus",
            "mdt",
            "udt",
            "other",
            "unknown",
        ],
        "embed_fit_scope": [
            "training_split",
            "controls_only",
            "observed_data",
            "pooled_observed_and_predicted",
            "pretrained",
            "not_applicable",
            "other",
            "unknown",
        ],
        "reference_population": [
            "none",
            "control",
            "training_perturbations",
            "additive_single_perturbations",
            "other",
        ],
        "reference_matching_policy": [
            "matched",
            "no_matching",
            "unspecified",
        ],
        "reference_matching_factors": [
            "batch",
            "plate",
            "replicate",
            "cell_line",
            "cell_type",
            "donor",
            "timepoint",
            "cell_level",
            "other",
        ],
        "reference_pairing": [
            "shared_observed",
            "split_observed",
            "separate_predicted",
            "observed_only",
            "unspecified",
        ],
        "reference_sampling": [
            "fixed_count",
            "sampled_unspecified",
        ],
        "feature_set": ["All", "HVG", "HEG", "DEG", "Curated", "Other"],
        "feature_k_bin": ["1-50", "51-250", "251-1000", ">1000", "truth-set-sized", "variable"],
        "target_gene_policy": [
            "ordinary",
            "exclude_own_target",
            "exclude_all_panel_targets",
            "force_include_target",
            "not_applicable",
            "unspecified",
        ],
        "target_policy_exclusion_stage": [
            "before_feature_selection",
            "after_feature_selection",
            "not_applicable",
            "unknown",
        ],
        "target_policy_backfill": [
            "yes",
            "no",
            "not_applicable",
            "unknown",
        ],
        "cell_sample_size_policy": [
            "matched_equal",
            "independent_cap",
            "fixed_predicted",
            "no_subsampling",
            "other",
            "not_applicable",
            "unspecified",
        ],
        "weighting": ["uniform", "continuous"],
        "metric_family": [
            "centroid",
            "marginal_distribution",
            "joint_distribution",
            "differential_expression",
            "composition",
        ],
        "de_evaluated_object": [
            "continuous_evidence",
            "ranked_genes",
            "binary_calls",
            "top_k_set",
            "signed_classes",
        ],
        "de_method": [
            "wilcoxon_mann_whitney",
            "t_test",
            "t_test_overestim_var",
            "deseq2",
            "edger",
            "limma",
            "effect_size_only",
            "other",
            "unknown",
        ],
        "de_multiple_testing": [
            "benjamini_hochberg",
            "bonferroni",
            "none",
            "not_applicable",
            "other",
            "unknown",
        ],
        "de_evidence_basis": sorted(db_build.V3_DE_EVIDENCE_BASES),
        "comparison_axis": [
            "across_features_per_condition",
            "across_cells_and_features_per_condition",
            "across_features_per_cell",
            "unresolved",
            "across_conditions",
            "across_conditions_per_feature",
            "across_conditions_and_features",
            "other",
        ],
        "cross_perturbation_group": [
            "perturbation_discrimination",
            "relational_structure",
            "effect_size",
            "hit_retrieval",
        ],
        "discrimination_distance_metric": [
            "l1",
            "euclidean",
            "mse",
            "rmse",
            "squared_euclidean",
            "cosine",
            "pearson",
            "energy",
            "mae",
            "topk_recall",
            "unspecified",
        ],
        "discrimination_candidate_pool": [
            "held_out_only",
            "held_out_plus_training",
            "held_out_plus_controls",
            "cross_context_pooled",
            "subsampled",
            "other",
            "unspecified",
        ],
        "discrimination_tie_handling": [
            "strict",
            "inclusive",
            "midrank",
            "index_order",
            "random_shuffle",
            "other",
            "unspecified",
        ],
        "discrimination_rank_denominator": [
            "n",
            "n_minus_1",
            "not_applicable",
            "unspecified",
        ],
        "intervention_component_kind": ["genetic", "chemical", "biological"],
        "intervention_mechanism": [
            "crispri",
            "crispra",
            "crispr_ko",
            "rna_knockdown",
            "orf_overexpression",
            "engineered_or_coding_variant",
            "small_molecule",
            "cytokine_or_ligand",
            "antibody",
            "infection_or_microbial_stimulus",
            "differentiation_or_disease_state",
            "unperturbed_reference",
            "unspecified",
        ],
        "target_context_data": [
            "no_target_context_data",
            "controls_only",
            "perturbation_responses_available",
        ],
        "subset_scope": ["complete", "selected", "unknown"],
        "evaluation_sampling": ["all_pairs", "non_de_downsampled", "other"],
        "ordered_axis_generalization": [
            "interpolation",
            "extrapolation",
            "position_unspecified",
        ],
        "reporting_status": ["encoded", "unresolved", "not_publicly_documented"],
        "post_metric_operation": ["baseline_normalization", "aggregation"],
        "aggregation_unit": sorted(db_build.AGGREGATION_UNITS),
        "normalization_formula": [
            "difference_from_baseline",
            "ratio_to_baseline",
            "fraction_of_reference_gap",
            "z_score",
            "other",
        ],
        "code_review_outcome": sorted(db_build.V3_CODE_REVIEW_OUTCOMES),
        "code_review_discrepancy_kinds": [
            "formula_bug",
            "feature_selection_mismatch",
            "preprocessing_mismatch",
            "aggregation_axis_mismatch",
            "target_policy_mismatch",
            "reference_mismatch",
            "de_method_mismatch",
            "other",
        ],
        "code_review_discrepancy_ranking_impact": [
            "changes_rankings",
            "rank_preserving",
            "unknown",
        ],
        "confidence": ["code_backed", "explicit", "inferred", "uncertain"],
        "evidence_source_type": [
            "paper",
            "supplement",
            "code",
            "project_documentation",
            "dataset",
        ],
    }


def _authoritative_sets() -> dict[str, set[str]]:
    return {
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


def _ordered_values(vocab_id: str, preferred: list[str], authoritative: set[str]) -> list[str]:
    ordered = [value for value in preferred if value in authoritative]
    extras = sorted(authoritative - set(ordered))
    return ordered + extras


def _build_metric_hierarchy(
    protocols: list[dict[str, str]],
    framework_links: dict[str, str],
) -> dict[str, Any]:
    metric_registry = yaml.safe_load(
        (DATABASE / "metric_registry.yaml").read_text(encoding="utf-8")
    )["metrics"]
    eq_registry = yaml.safe_load(
        (DATABASE / "ranking_equivalence_registry.yaml").read_text(encoding="utf-8")
    )["ranking_equivalence_families"]

    canonical_protocols: Counter[str] = Counter()
    canonical_papers: dict[str, set[str]] = defaultdict(set)
    canonical_reported: dict[str, Counter[str]] = defaultdict(Counter)
    canonical_scopes: dict[str, set[str]] = defaultdict(set)

    eq_protocols: Counter[str] = Counter()
    eq_papers: dict[str, set[str]] = defaultdict(set)
    eq_wide_observed: dict[str, Counter[str]] = defaultdict(Counter)

    wide_protocols: Counter[str] = Counter()
    wide_papers: dict[str, set[str]] = defaultdict(set)
    wide_scopes: dict[str, set[str]] = defaultdict(set)

    for row in protocols:
        paper = row.get("paper", "")
        mc = row.get("metric_canonical", "")
        eq = row.get("ranking_equivalence_family", "")
        wf = row.get("wide_display_family") or mc
        reported = (row.get("metric_reported") or "").strip()
        axis = (row.get("comparison_axis") or "").strip()
        is_cross = bool((row.get("cross_perturbation_group") or "").strip()) or (
            axis in db_build.V3_CROSS_CONDITION_AXES
        )
        scope = "cross" if is_cross else "per"

        if mc:
            canonical_protocols[mc] += 1
            if paper:
                canonical_papers[mc].add(paper)
            if reported:
                canonical_reported[mc][reported] += 1
            canonical_scopes[mc].add(scope)
        if eq:
            eq_protocols[eq] += 1
            if paper:
                eq_papers[eq].add(paper)
            if wf:
                eq_wide_observed[eq][wf] += 1
        if wf:
            wide_protocols[wf] += 1
            if paper:
                wide_papers[wf].add(paper)
            wide_scopes[wf].add(scope)

    # Map eq -> wide_display_family and eq -> canonical_metrics from registry
    eq_to_wide: dict[str, str] = {}
    eq_to_canonicals: dict[str, list[str]] = defaultdict(list)
    wide_to_eqs: dict[str, list[str]] = defaultdict(list)
    wide_labels: dict[str, str] = {}

    canonical_items: list[dict[str, Any]] = []
    for entry in metric_registry:
        mid = entry["id"]
        allowed_eqs = list(entry.get("allowed_ranking_equivalence_families") or [])
        wide_fams = list(entry.get("wide_display_families") or [])
        for idx, eq_id in enumerate(allowed_eqs):
            eq_to_canonicals[eq_id].append(mid)
            wide_id = wide_fams[idx] if idx < len(wide_fams) else (wide_fams[0] if wide_fams else eq_id)
            eq_to_wide.setdefault(eq_id, wide_id)
            if eq_id not in wide_to_eqs[wide_id]:
                wide_to_eqs[wide_id].append(eq_id)
        for wide_id in wide_fams:
            wide_labels.setdefault(wide_id, entry.get("label") or _humanize_token(wide_id))

        framework_page = None
        for candidate in [mid, *allowed_eqs, *wide_fams]:
            if candidate in framework_links:
                framework_page = framework_links[candidate]
                break

        scopes = canonical_scopes.get(mid, set())
        canonical_items.append({
            "id": mid,
            "label": entry.get("label") or _humanize_token(mid),
            "definition": entry.get("definition") or "",
            "default_orientation": entry.get("default_orientation") or "",
            "allowed_ranking_equivalence_families": allowed_eqs,
            "wide_display_families": wide_fams,
            "protocol_count": canonical_protocols[mid],
            "paper_count": len(canonical_papers[mid]),
            "cross_perturbation_only": scopes == {"cross"},
            "reported_names": [name for name, _ in canonical_reported[mid].most_common(8)],
            "framework_page": framework_page,
        })

    eq_items: list[dict[str, Any]] = []
    eq_by_id = {entry["id"]: entry for entry in eq_registry}
    for entry in eq_registry:
        eq_id = entry["id"]
        observed_wide = eq_wide_observed[eq_id].most_common(1)
        wide_id = observed_wide[0][0] if observed_wide else eq_to_wide.get(eq_id, eq_id)
        if eq_id not in wide_to_eqs[wide_id]:
            wide_to_eqs[wide_id].append(eq_id)
        eq_items.append({
            "id": eq_id,
            "label": entry.get("label") or _humanize_token(eq_id),
            "rationale": entry.get("rationale") or "",
            "wide_display_family": wide_id,
            "canonical_metrics": sorted(set(eq_to_canonicals[eq_id])),
            "protocol_count": eq_protocols[eq_id],
            "paper_count": len(eq_papers[eq_id]),
        })

    wide_items: list[dict[str, Any]] = []
    all_wide_ids = sorted(set(wide_to_eqs.keys()) | set(wide_protocols.keys()))
    for wide_id in all_wide_ids:
        member_eqs = sorted(set(wide_to_eqs.get(wide_id, [])))
        member_canonicals = sorted({
            mid for eq_id in member_eqs for mid in eq_to_canonicals.get(eq_id, [])
        })
        scopes = wide_scopes.get(wide_id, set())
        label = (
            eq_by_id[wide_id]["label"]
            if wide_id in eq_by_id
            else wide_labels.get(wide_id, _humanize_token(wide_id))
        )
        wide_items.append({
            "id": wide_id,
            "label": label,
            "framework_page": framework_links.get(wide_id),
            "ranking_equivalence_families": member_eqs,
            "canonical_metrics": member_canonicals,
            "protocol_count": wide_protocols[wide_id],
            "paper_count": len(wide_papers[wide_id]),
            "cross_perturbation_only": scopes == {"cross"},
        })

    wide_items.sort(key=lambda item: (-item["protocol_count"], item["id"]))
    eq_items.sort(key=lambda item: (-item["protocol_count"], item["id"]))
    canonical_items.sort(key=lambda item: (-item["protocol_count"], item["id"]))

    return {
        "wide_display_families": wide_items,
        "ranking_equivalence_families": eq_items,
        "canonical_metrics": canonical_items,
    }


def _extract_protocol_yaml_snippet(paper: str, protocol_id: str) -> str:
    record_path = DATABASE / "records" / f"{paper}.yaml"
    if not record_path.exists():
        return ""
    record = yaml.safe_load(record_path.read_text(encoding="utf-8"))
    local_id = protocol_id.split("__", 1)[1] if "__" in protocol_id else protocol_id
    for proto in record.get("protocols") or []:
        if proto.get("id") == local_id:
            compact = {
                key: value
                for key, value in proto.items()
                if key not in ("details",) or len(str(value)) < 320
            }
            return yaml.safe_dump(compact, sort_keys=False, allow_unicode=True, width=88).strip()
    return ""


def _build_examples(
    example_specs: list[dict[str, Any]],
    protocols: list[dict[str, str]],
    papers: list[dict[str, Any]],
    reporting_pipelines: list[dict[str, str]],
) -> list[dict[str, Any]]:
    protocols_by_id = {row["protocol_id"]: row for row in protocols}
    papers_by_id = {paper["paper"]: paper for paper in papers}
    examples: list[dict[str, Any]] = []
    for spec in example_specs:
        pid = spec["protocol_id"]
        row = protocols_by_id.get(pid)
        if not row:
            continue
        paper = papers_by_id.get(spec["paper"], {})
        bands = _wide_bands_for_protocol(row)
        linked_pipelines = [
            {
                "id": pipe["reporting_pipeline_id"],
                "label": pipe["label"],
                "status": pipe["status"],
                "step_summary": pipe["step_summary"],
            }
            for pipe in reporting_pipelines
            if pid in (pipe.get("input_protocol_ids") or "").split(";")
        ]
        is_cross = bands["crossPerturbation"] != "Per condition"
        scope_part = "&evaluationScope=cross-condition" if is_cross else ""
        atlas_link = (
            f"#/atlas?intervention=all&population={bands['population']}"
            f"&metric={bands['metric']}{scope_part}"
        )
        examples.append({
            "id": spec["id"],
            "title": spec["title"],
            "subtitle": spec["subtitle"],
            "why_notable": spec["why_notable"],
            "paper": spec["paper"],
            "paper_title": paper.get("title") or spec["paper"],
            "paper_year": paper.get("year"),
            "protocol_id": pid,
            "metric_reported": row.get("metric_reported", ""),
            "metric_canonical": row.get("metric_canonical", ""),
            "ranking_equivalence_family": row.get("ranking_equivalence_family", ""),
            "wide_display_family": row.get("wide_display_family", ""),
            "yaml_snippet": _extract_protocol_yaml_snippet(spec["paper"], pid),
            "matrix_bands": bands,
            "reporting_pipelines": linked_pipelines,
            "atlas_link": atlas_link,
        })
    return examples


def build_ontology_reference(
    papers: list[dict[str, Any]],
    datasets: list[dict[str, Any]],
    protocols: list[dict[str, str]],
    contexts: list[dict[str, str]],
    evidence: list[dict[str, str]],
    reporting_pipelines: list[dict[str, str]],
    generated_at: str,
) -> dict[str, Any]:
    """Assemble the complete public ontology reference artifact."""
    curated = json.loads((CONTENT / "ontology_reference.json").read_text(encoding="utf-8"))
    counts_by_vocab = _collect_vocabulary_counts(
        papers, datasets, protocols, contexts, evidence, reporting_pipelines
    )
    enum_order = _canonical_enum_map()
    authoritative = _authoritative_sets()

    entity_counts = {
        "scholarly_record": len(papers),
        "evaluation_context": len(contexts),
        "canonical_dataset": len(datasets),
        "atomic_protocol": len(protocols),
        "de_construction": sum(1 for row in protocols if (row.get("de_definition") or "").strip()),
        "reporting_pipeline": len(reporting_pipelines),
        "evidence": len(evidence),
    }

    entities = [
        {**entity, "record_count": entity_counts.get(entity["id"], 0)}
        for entity in curated["entities"]
    ]

    vocabularies: list[dict[str, Any]] = []
    total_terms = 0
    for vocab_id, meta in curated["vocabularies"].items():
        preferred = enum_order.get(vocab_id, [])
        auth_set = authoritative.get(vocab_id, set(meta["terms"].keys()))
        ordered_terms = _ordered_values(vocab_id, preferred, auth_set)
        term_counts = counts_by_vocab.get(vocab_id, {})

        values_out: list[dict[str, Any]] = []
        for value in ordered_terms:
            term_meta = meta["terms"].get(value, {})
            item_count, paper_count = term_counts.get(value, (0, 0))
            values_out.append({
                "value": value,
                "compact_label": term_meta.get("compact") or _humanize_token(value),
                "expanded_label": term_meta.get("expanded") or term_meta.get("compact") or _humanize_token(value),
                "definition": term_meta.get("definition") or f"Controlled database value '{value}'.",
                "item_count": item_count,
                "paper_count": paper_count,
                "atlas_filter_value": term_meta.get("atlas_filter_value"),
                "framework_page": term_meta.get("framework_page") or meta.get("framework_page"),
            })
        total_terms += len(values_out)
        vocabularies.append({
            "id": vocab_id,
            "title": meta["title"],
            "entity_id": meta["entity_id"],
            "field_path": meta["field_path"],
            "matrix_band_key": meta.get("matrix_band_key"),
            "atlas_filter_key": meta.get("atlas_filter_key"),
            "palette_key": meta.get("palette_key"),
            "framework_page": meta.get("framework_page"),
            "description": meta["description"],
            "count_unit": (
                "sources"
                if meta["entity_id"] == "scholarly_record"
                else "datasets"
                if meta["entity_id"] == "canonical_dataset"
                else "contexts"
                if meta["entity_id"] == "evaluation_context"
                else "pipelines"
                if meta["entity_id"] == "reporting_pipeline"
                else "evidence records"
                if meta["entity_id"] == "evidence"
                else "protocols"
            ),
            "values": values_out,
        })

    metric_hierarchy = _build_metric_hierarchy(
        protocols, curated.get("framework_metric_links") or {}
    )
    examples = _build_examples(
        curated.get("examples") or [],
        protocols,
        papers,
        reporting_pipelines,
    )

    return {
        "schema_version": curated["schema_version"],
        "generated_at": generated_at,
        "summary": {
            "entities": len(entities),
            "vocabulary_groups": len(vocabularies),
            "vocabulary_terms": total_terms,
            "canonical_metrics": len(metric_hierarchy["canonical_metrics"]),
            "ranking_equivalence_families": len(metric_hierarchy["ranking_equivalence_families"]),
            "wide_display_families": len(metric_hierarchy["wide_display_families"]),
        },
        "entities": entities,
        "matrix_bands": curated["matrix_bands"],
        "vocabularies": vocabularies,
        "metric_hierarchy": metric_hierarchy,
        "examples": examples,
    }
