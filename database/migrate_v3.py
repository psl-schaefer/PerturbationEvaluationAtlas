#!/usr/bin/env python3
"""Migrate the evaluation-protocol pilot from ontology v2.2 to v3.0.

The migration is deliberately deterministic.  It preserves source wording and
evidence while factoring the flat v2 protocol rows into representation,
comparison-feature, metric, DE, code-review, and reporting-pipeline entities.
Anything the v2 evidence cannot establish is encoded as partial/unknown rather
than guessed.
"""

from __future__ import annotations

import copy
import re
from pathlib import Path
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "records"
METRIC_REGISTRY = ROOT / "metric_registry.yaml"
EQUIVALENCE_REGISTRY = ROOT / "ranking_equivalence_registry.yaml"


POOLED_RESPONSE_PROTOCOLS = {
    "SynthPert": {
        "de_binary_macro_auroc",
        "direction_binary_macro_auroc",
        "three_class_accuracy",
        "not_de_precision",
        "not_de_recall",
        "not_de_f1",
        "up_precision",
        "up_recall",
        "up_f1",
        "down_precision",
        "down_recall",
        "down_f1",
    },
    "hoEMBERContextualizedGene2026": {"pooled_auroc", "pooled_auprc"},
    "perturbQA": {"de_macro_auroc", "direction_macro_auroc"},
    "lingshuCell": {"pearson_absolute_delta"},
    "squidiff": {"pearson_sciplex_pooled", "r2_sciplex_pooled"},
}

CHALLENGE_RECORDS = {
    "VirtualCellChallenge",
    "arcVirtualCellChallengeWrapUp2025",
    "broad_obesity_ml_competition_2025",
    "burkhardtOpenProblemsSingleCell2023",
    "mylliaEchoesSilencedGenes2026",
    "zhangCommunityMachineLearning2026",
}


def label(value: str) -> str:
    return value.replace("_", " ").replace("-", " ").strip().title()


def populated(value: Any) -> bool:
    """Return whether a migrated scalar/list field contains source information."""
    return value is not None and value != "" and value != []


def resolved_metric_family(protocol: dict[str, Any]) -> str:
    explicit = protocol.get("metric_family")
    if explicit:
        return explicit
    return {
        "PBULK": "centroid",
        "VAR": "marginal_distribution",
        "DE": "differential_expression",
        "COMP": "composition",
    }[protocol["population"]]


def infer_orientation(metric: str) -> str:
    lower_tokens = (
        "error",
        "distance",
        "mse",
        "mae",
        "rmse",
        "deviance",
        "loss",
        "divergence",
        "norm",
    )
    higher_tokens = (
        "accuracy",
        "agreement",
        "correlation",
        "pearson",
        "spearman",
        "r2",
        "auroc",
        "auprc",
        "precision",
        "recall",
        "overlap",
        "jaccard",
        "similarity",
        "f1",
    )
    lowered = metric.lower()
    if any(token in lowered for token in lower_tokens):
        return "lower_is_better"
    if any(token in lowered for token in higher_tokens):
        return "higher_is_better"
    return "context_dependent"


def wide_family(equivalence: str) -> str:
    return {
        "absolute-error": "MAE",
        "l2-distance": "MSE",
        "mean-per-perturbation-rmse": "MSE",
        "pooled-squared-error": "MSE",
        "squared-error": "MSE",
    }.get(equivalence, equivalence)


def expression_scale(normalization: str) -> str:
    text = normalization.lower()
    if any(token in text for token in ("z-normal", "z-score", "standardized")):
        return "standardized_expression"
    if any(token in text for token in ("log1p", "log2", "log-normal", "log transform", "log-transform")):
        return "log_expression"
    if any(token in text for token in ("normalized expression", "linear-normalized", "cpm", "tpm")):
        return "linear_normalized_expression"
    if "raw count" in text or "raw umi" in text:
        return "counts"
    return "unknown"


def normalize_step(normalization: str, evidence: list[str]) -> dict[str, Any] | None:
    text = normalization.lower()
    if not any(
        token in text
        for token in (
            "library-size",
            "library size",
            "total-count",
            "total count",
            "cp10k",
            "cpm",
            "tpm",
            "normalize_total",
            "normalized to",
        )
    ):
        return None
    if "tpm" in text:
        method = "transcripts_per_million"
        target = {"strategy": "fixed", "value": 1_000_000}
    elif "median" in text and not re.search(r"(?:to|=)\s*[\d,]+", text):
        method = "total_count"
        target = {"strategy": "median_input_total"}
    else:
        method = "total_count"
        match = re.search(r"(?:to|=|size[- ]?)\s*([\d,]+)", text)
        if match:
            target = {"strategy": "fixed", "value": int(match.group(1).replace(",", ""))}
        elif "cp10k" in text:
            target = {"strategy": "fixed", "value": 10_000}
        elif "cpm" in text:
            target = {"strategy": "fixed", "value": 1_000_000}
        else:
            target = {"strategy": "other"}
    result: dict[str, Any] = {
        "operation": "normalize_counts",
        "method": method,
        "target": target,
    }
    if evidence:
        result["evidence"] = evidence
    if target["strategy"] == "other":
        result["details"] = "The source states count normalization but does not provide a controlled target."
    return result


def log_step(normalization: str, evidence: list[str]) -> dict[str, Any] | None:
    text = normalization.lower()
    if not any(token in text for token in ("log1p", "log2", "log transform", "log-transform", "log-normal")):
        return None
    base: str | int = 2 if "log2" in text else "e"
    result: dict[str, Any] = {
        "operation": "log_transform",
        "base": base,
        "pseudocount": 1,
    }
    if evidence:
        result["evidence"] = evidence
    return result


def representation_steps(
    protocol: dict[str, Any],
    normalization: str,
    normalization_evidence: list[str],
) -> tuple[dict[str, Any], dict[str, Any]]:
    output_population = protocol["population"]
    output_space = protocol["space"]
    text = normalization.lower()
    steps: list[dict[str, Any]] = []
    starts_from_counts = any(
        token in text
        for token in ("raw count", "raw umi", "library-size", "total-count", "cp10k", "cpm", "tpm")
    )
    input_population = "SC" if starts_from_counts else output_population
    input_scale = "counts" if starts_from_counts else expression_scale(normalization)

    sum_before_normalize = output_population == "PBULK" and any(
        token in text for token in ("group-summed", "pseudobulk-sum", "sum raw counts", "summed across")
    )
    if sum_before_normalize:
        steps.append({"operation": "sum_counts_across_cells", "group_by": ["context", "perturbation"]})

    if step := normalize_step(normalization, normalization_evidence):
        steps.append(step)
    if step := log_step(normalization, normalization_evidence):
        steps.append(step)

    if any(token in text for token in ("z-normal", "z-score", "standardized")):
        steps.append(
            {
                "operation": "z_score_features",
                "reference_data": "other",
                "details": "Exact fitting population is retained in the source evidence and normalization description.",
            }
        )

    if output_population == "PBULK" and input_population == "SC" and not sum_before_normalize:
        steps.append({"operation": "mean_expression_across_cells", "group_by": ["context", "perturbation"]})
    elif output_population == "VAR":
        steps.append({"operation": "compute_gene_variance", "estimator": "other"})
    elif output_population == "COMP":
        steps.append({"operation": "compute_cell_state_composition"})

    if output_population == "DE":
        steps.append({"operation": "compute_differential_expression", "definition": "protocol_de_definition"})

    centering = protocol["centering"]
    if output_population != "DE" and centering != "uncentered":
        reference = {
            "control-centered": "control",
            "control-logfc": "control",
            "control-ratio": "control",
            "pert-centered": "training_perturbations",
        }.get(centering, protocol.get("reference_basis", "other"))
        steps.append(
            {
                "operation": "subtract_reference",
                "reference_population": reference,
                "details": protocol.get("reference_details", "Exact reference construction is described by linked evidence."),
            }
        )

    if output_space not in {"GEX", "NR"}:
        steps.append(
            {
                "operation": "embed",
                "target_space": output_space,
                "method": protocol.get("space_method", "other"),
            }
        )

    # The v2 source stored normalization once per paper.  A mechanical migration
    # cannot establish that the same construction applies to every protocol, or
    # that observed and predicted sides were treated identically.  Semantic
    # review may promote an individual block to ``complete`` after checking its
    # linked paper and code evidence.
    completeness = "partial" if normalization or normalization_evidence or steps else "unknown"

    block: dict[str, Any] = {
        "input_state": {
            "population": input_population,
            "space": "GEX" if starts_from_counts else output_space,
            "expression_scale": input_scale,
        },
        "steps": steps,
        "output": {"population": output_population, "space": output_space},
        "pipeline_completeness": completeness,
    }
    if normalization_evidence:
        block["evidence"] = normalization_evidence
    if normalization:
        block["details"] = normalization
    return block, copy.deepcopy(block)


def feature_selection(
    protocol: dict[str, Any], reference_population: str
) -> dict[str, Any]:
    old = protocol["feature_set"]
    ranking_basis = None
    if old == "DEG-significance":
        feature_set, ranking_basis = "DEG", "significance"
    elif old == "DEG-effect":
        feature_set, ranking_basis = "DEG", "effect"
    else:
        feature_set = old
    result: dict[str, Any] = {"feature_set": feature_set}
    if ranking_basis:
        result["feature_ranking_basis"] = ranking_basis
    if protocol.get("feature_ranking"):
        result["details"] = protocol["feature_ranking"]
    if populated(protocol.get("feature_k")):
        result["k"] = protocol["feature_k"]
    if feature_set == "DEG":
        result["de_definition"] = {
            "method": "unknown",
            "reference_population": reference_population,
            "multiple_testing": "unknown",
            "evidence_basis": "effect_size" if ranking_basis == "effect" else "unknown",
            "evaluated_object": "top_k_set" if populated(protocol.get("feature_k")) else "binary_calls",
            "thresholds": [],
            "applies_to": "observed",
            **({"ranking_basis": ranking_basis} if ranking_basis else {}),
            **({"top_k": protocol["feature_k"]} if isinstance(protocol.get("feature_k"), int) else {}),
            **({"top_k_rule": "fixed"} if isinstance(protocol.get("feature_k"), int) else {}),
            "details": protocol.get(
                "feature_ranking",
                "The v2 record identified a DEG feature panel but did not fully structure its calling pipeline.",
            ),
        }
    return result


def feature_weighting(protocol: dict[str, Any]) -> dict[str, Any]:
    old = protocol.get("weighting", "uniform")
    if old == "uniform":
        return {"weighting": "uniform"}
    source = protocol.get("weight_source")
    if not source:
        source = "DE_statistic" if old == "continuous_DE" else "effect_magnitude"
    source = {
        "DE-statistic": "DE_statistic",
        "effect-magnitude": "effect_magnitude",
    }.get(source, source)
    if source not in {"DE_statistic", "effect_magnitude", "variance_ratio", "other"}:
        source = "other"
    result: dict[str, Any] = {"weighting": "continuous", "weight_source": source}
    for old_key, new_key in (
        ("weight_reference", "reference_population"),
        ("weight_data", "data"),
        ("weight_transform", "transform"),
    ):
        if populated(protocol.get(old_key)):
            result[new_key] = protocol[old_key]
    return result


def de_definition(
    protocol: dict[str, Any], reference_population: str
) -> dict[str, Any] | None:
    if protocol["population"] != "DE":
        return None
    details = " ".join(
        str(item)
        for item in (protocol.get("feature_ranking"), protocol.get("details"))
        if item
    )
    text = details.lower()
    method = "unknown"
    for token, value in (
        ("wilcoxon", "wilcoxon_mann_whitney"),
        ("mann-whitney", "wilcoxon_mann_whitney"),
        ("mann whitney", "wilcoxon_mann_whitney"),
        ("t-test_overestim_var", "t_test_overestim_var"),
        ("t-test", "t_test"),
        ("deseq2", "deseq2"),
        ("edger", "edger"),
        ("limma", "limma"),
    ):
        if token in text:
            method = value
            break
    evidence_basis = {
        "LFC": "effect_size",
        "statistic": "test_statistic",
        "significance": "adjusted_p_value",
        "signed_score": "signed_score",
        "mixed": "mixed",
    }[protocol["de_evidence"]]
    result: dict[str, Any] = {
        "method": method,
        "reference_population": reference_population,
        "multiple_testing": "benjamini_hochberg" if any(token in text for token in ("bh", "benjamini")) else "unknown",
        "evidence_basis": evidence_basis,
        "evaluated_object": {
            "continuous": "continuous_evidence",
            "rank": "ranked_genes",
            "set": "binary_calls",
            "class": "signed_classes",
        }[protocol["de_object"]],
        "thresholds": [],
        "applies_to": "both",
    }
    if populated(protocol.get("feature_k")):
        if isinstance(protocol["feature_k"], int):
            result["top_k"] = protocol["feature_k"]
            result["top_k_rule"] = "fixed"
        else:
            result["top_k_rule"] = "other"
    if protocol.get("feature_ranking"):
        result["ranking_details"] = protocol["feature_ranking"]
    if details:
        result["details"] = details
    return result


def migrate_cross_perturbation(citekey: str, protocol: dict[str, Any]) -> None:
    group = protocol.get("cross_perturbation_group")
    method = protocol.get("cross_perturbation_method")
    if citekey in POOLED_RESPONSE_PROTOCOLS and protocol["id"] in POOLED_RESPONSE_PROTOCOLS[citekey]:
        group, method = "pooled_response", None
    if method == "hit_ranking":
        method = "perturbation_hit_retrieval"
    if method == "pooled_vector_agreement":
        method = None
    if citekey == "zhangCommunityMachineLearning2026" and method == "ranking_agreement":
        group, method = "hit_retrieval", "perturbation_hit_retrieval"
        protocol.setdefault("hit_target", "other")
        protocol.setdefault("hit_truth_source", "observed_test_data")
        protocol.setdefault("hit_truth_score_method", "direct_measurement")
        protocol.setdefault("hit_truth_resource", "observed intervention ranking")
        protocol.setdefault("hit_truth_rule", "top_k")
        protocol.setdefault("hit_truth_threshold", "varying K over the complete ranking")
        protocol.setdefault("hit_truth_multiple_testing", "not_applicable")
    if citekey == "kernfeldComparisonComputationalMethods2025" and protocol["id"] == "cell_label_accuracy":
        group, method = "relational_structure", "reference_cluster_assignment_agreement"
    if citekey == "state" and protocol["id"] == "drug_similarity_ari_k5":
        group, method = "relational_structure", "independent_partition_agreement"
    if group:
        protocol["cross_perturbation_group"] = group
        if method:
            protocol["cross_perturbation_method"] = method
        else:
            protocol.pop("cross_perturbation_method", None)


def code_review(
    protocol: dict[str, Any],
    evidence: dict[str, dict[str, Any]],
    normalization_evidence: list[str],
) -> dict[str, Any]:
    linked = list(protocol.get("evidence", [])) + list(normalization_evidence)
    for step in protocol.get("post_metric_steps", []):
        linked.extend(step.get("evidence", []))
    code_ids = sorted({item for item in linked if evidence.get(item, {}).get("source_type") == "code"})
    if code_ids:
        return {"outcome": "code_evidence_linked", "evidence": code_ids}
    if any(item.get("source_type") == "code" for item in evidence.values()):
        details = (
            "Public evaluation code for this record was inspected, but the "
            "available immutable code evidence does not establish this exact "
            "atomic protocol."
        )
    else:
        details = (
            "No publicly verifiable implementation of this exact atomic "
            "protocol was located during the completed code audit."
        )
    return {
        "outcome": "no_verifiable_code",
        "details": details,
    }


def migrate_reporting_steps(steps: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Disambiguate the formerly overloaded aggregation unit ``replicate``."""
    migrated = copy.deepcopy(steps)
    for step in migrated:
        if step.get("operation") != "aggregation" or step.get("unit") != "replicate":
            continue
        details = str(step.get("details", "")).lower()
        if any(token in details for token in ("bootstrap", "resample", "subsample", "control-pool")):
            step["unit"] = "resample"
        elif any(token in details for token in ("split", "held-out fold", "prediction fold")):
            step["unit"] = "fold"
        elif any(token in details for token in ("seed", "initialization", "independent run", "training/evaluation repeat", "stochastic generation", "experiment")):
            step["unit"] = "seed"
        # Remaining cases are independently measured experimental replicates.
    return migrated


def migrate_protocol(
    citekey: str,
    protocol: dict[str, Any],
    normalization: str,
    normalization_evidence: list[str],
    evidence: dict[str, dict[str, Any]],
) -> tuple[dict[str, Any], dict[str, Any] | None]:
    old = copy.deepcopy(protocol)
    migrate_cross_perturbation(citekey, old)
    observed, predicted = representation_steps(old, normalization, normalization_evidence)
    reference_population = old.get("reference_basis")
    if not reference_population:
        reference_population = {
            "uncentered": "none",
            "control-centered": "control",
            "control-logfc": "control",
            "control-ratio": "control",
            "pert-centered": "training_perturbations",
            "other": "other",
        }[old["centering"]]
    new: dict[str, Any] = {
        "id": old["id"],
        "contexts": old["contexts"],
        "observed_representation": observed,
        "predicted_representation": predicted,
        "comparison_features": feature_selection(old, reference_population),
        "feature_weighting": feature_weighting(old),
        "metric_family": resolved_metric_family(old),
        "metric_reported": old["metric_reported"],
        "metric_canonical": old["metric_canonical"],
        "ranking_equivalence_family": old["ranking_equivalence_family"],
        "reference_population": reference_population,
        "code_review": code_review(old, evidence, normalization_evidence),
        "evidence": old["evidence"],
        "confidence": old["confidence"],
    }
    for key in (
        "reference_details",
        "response_transform",
        "cross_perturbation_group",
        "cross_perturbation_method",
        "hit_target",
        "hit_truth_source",
        "hit_truth_score_method",
        "hit_truth_resource",
        "hit_truth_rule",
        "hit_truth_threshold",
        "hit_truth_multiple_testing",
        "details",
    ):
        if populated(old.get(key)):
            new[key] = old[key]
    if definition := de_definition(old, reference_population):
        new["de_definition"] = definition

    pipeline = None
    steps = migrate_reporting_steps(old.get("post_metric_steps", []))
    status = old.get("post_metric_status")
    if steps:
        pipeline = {
            "id": f"{old['id']}__reported",
            "label": f"Reported {old['metric_reported']}",
            "inputs": [old["id"]],
            "status": "encoded",
            "steps": steps,
            "evidence": sorted(
                set(old["evidence"]) | {item for step in steps for item in step.get("evidence", [])}
            ),
            "confidence": old["confidence"],
        }
    elif status in {"unresolved", "not_publicly_documented"}:
        pipeline = {
            "id": f"{old['id']}__reported",
            "label": f"Reported {old['metric_reported']}",
            "inputs": [old["id"]],
            "status": status,
            "evidence": old["evidence"],
            "confidence": old["confidence"],
            "details": old.get("details", "The required score reduction could not be fully encoded."),
        }
    return new, pipeline


def migrate_file(path: Path) -> tuple[set[tuple[str, str]], set[str]]:
    document = yaml.safe_load(path.read_text())
    citekey = document["paper"]["citekey"]
    evidence = {item["id"]: item for item in document["evidence"]}
    normalization = str(document.pop("normalization", ""))
    normalization_evidence = list(document.pop("normalization_evidence", []))
    role = document["paper"].get("role")
    if citekey in CHALLENGE_RECORDS or role == "competition":
        document["paper"]["record_type"] = "challenge"
        document["paper"]["role"] = "independent_benchmark"
    else:
        document["paper"]["record_type"] = "paper"

    metric_pairs: set[tuple[str, str]] = set()
    equivalences: set[str] = set()
    pipelines: list[dict[str, Any]] = []
    protocols: list[dict[str, Any]] = []
    for protocol in document.get("protocols", []):
        metric_pairs.add((protocol["metric_canonical"], protocol["ranking_equivalence_family"]))
        equivalences.add(protocol["ranking_equivalence_family"])
        migrated, pipeline = migrate_protocol(
            citekey,
            protocol,
            normalization,
            normalization_evidence,
            evidence,
        )
        protocols.append(migrated)
        if pipeline:
            pipelines.append(pipeline)
    document["protocols"] = protocols

    for summary in document.pop("summaries", []):
        pipelines.append(
            {
                "id": summary["id"],
                "label": summary["label"],
                "inputs": summary["inputs"],
                "status": "encoded",
                "steps": migrate_reporting_steps(summary["post_metric_steps"]),
                "evidence": summary["evidence"],
                "confidence": summary["confidence"],
                **({"details": summary["details"]} if summary.get("details") else {}),
            }
        )
    if pipelines:
        document["reporting_pipelines"] = pipelines

    path.write_text(
        yaml.safe_dump(
            document,
            sort_keys=False,
            allow_unicode=True,
            width=110,
        )
    )
    return metric_pairs, equivalences


def write_registries(metric_pairs: set[tuple[str, str]], equivalences: set[str]) -> None:
    by_metric: dict[str, set[str]] = {}
    for metric, family in metric_pairs:
        by_metric.setdefault(metric, set()).add(family)
    metrics = []
    for metric in sorted(by_metric):
        families = sorted(by_metric[metric])
        metrics.append(
            {
                "id": metric,
                "label": label(metric),
                "definition": (
                    f"Controlled canonical metric key {metric}. Exact formulas, "
                    "parameters, weighting, and source evidence remain on each "
                    "AtomicProtocol."
                ),
                "default_orientation": infer_orientation(metric),
                "allowed_ranking_equivalence_families": families,
                # Positional mapping to allowed_ranking_equivalence_families;
                # duplicates are intentional when several exact constructions
                # collapse to one readable wide-table family.
                "wide_display_families": [wide_family(family) for family in families],
            }
        )
    METRIC_REGISTRY.write_text(
        yaml.safe_dump({"version": "3.0", "metrics": metrics}, sort_keys=False, allow_unicode=True, width=110)
    )
    families = [
        {
            "id": family,
            "label": label(family),
            "rationale": "Groups only ranking-equivalent atomic metric constructions when all other ranking-relevant protocol fields are fixed.",
        }
        for family in sorted(equivalences)
    ]
    EQUIVALENCE_REGISTRY.write_text(
        yaml.safe_dump(
            {"version": "3.0", "ranking_equivalence_families": families},
            sort_keys=False,
            allow_unicode=True,
            width=110,
        )
    )


def main() -> None:
    metric_pairs: set[tuple[str, str]] = set()
    equivalences: set[str] = set()
    for path in sorted(DATA_DIR.glob("*.yaml")):
        file_pairs, file_equivalences = migrate_file(path)
        metric_pairs |= file_pairs
        equivalences |= file_equivalences
    write_registries(metric_pairs, equivalences)
    print(f"Migrated {len(list(DATA_DIR.glob('*.yaml')))} records to ontology v3.0")


if __name__ == "__main__":
    main()
