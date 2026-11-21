#!/usr/bin/env python3
"""Migrate Evaluation Contexts from legacy task labels to task taxonomy v2.

The migration is intentionally evidence-conservative. Contexts whose exact
condition split is ineligible or unresolved are removed from canonical records
and recorded in a generated migration ledger. The script is idempotent and
supports a report-only mode before any YAML is rewritten.
"""

from __future__ import annotations

import argparse
from collections import Counter
from copy import deepcopy
from datetime import date
from pathlib import Path
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[1]
RECORDS = ROOT / "database" / "records"
DATASETS = ROOT / "database" / "datasets"
PLAN_PATH = ROOT / "database" / "task_taxonomy_migration.yaml"
PILOT_PATH = ROOT / "prototypes" / "task-taxonomy-v2" / "pilot.yaml"
LEDGER_PATH = ROOT / "database" / "task_taxonomy_migration_ledger.yaml"
REPORTING_TIERS_PATH = ROOT / "database" / "reporting_tiers.yaml"

COMPONENT_KINDS = {"genetic", "chemical", "biological"}
TARGET_CONTEXT_VALUES = {
    "no_target_context_data",
    "controls_only",
    "perturbation_responses_available",
}
ORDERED_AXIS_VALUES = {"interpolation", "extrapolation", "position_unspecified"}
MODALITY_COMPOSITIONS = {
    "single_gene": [{"genetic": 1}],
    "gene_combination": [{"genetic": 2}],
    "single_compound": [{"chemical": 1}],
    "compound_combination": [{"chemical": 2}],
    "cytokine": [{"biological": 1}],
    "other": [{"biological": 1}],
}
UNCLEAR_SPLIT_PHRASES = (
    "exact per-dataset split details not stated",
    "condition-disjoint test split also remains unspecified",
    "does not specify the actual label split",
)


def load_plain(path: Path) -> dict[str, Any]:
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def load_roundtrip(path: Path) -> dict[str, Any]:
    return load_plain(path)


class MigrationDumper(yaml.SafeDumper):
    """Readable YAML that preserves multiline scalar content exactly."""


def represent_migration_string(dumper: MigrationDumper, value: str):
    style = "|" if "\n" in value else None
    return dumper.represent_scalar("tag:yaml.org,2002:str", value, style=style)


def represent_migration_none(dumper: MigrationDumper, _value: None):
    return dumper.represent_scalar("tag:yaml.org,2002:null", "")


MigrationDumper.add_representer(str, represent_migration_string)
MigrationDumper.add_representer(type(None), represent_migration_none)


def context_key(record_name: str, context_id: str) -> str:
    return f"{record_name}/{context_id}"


def stable_unique(values: list[str]) -> list[str]:
    return list(dict.fromkeys(values))


def scalar_strings(value: Any) -> set[str]:
    if isinstance(value, str):
        return {value}
    if isinstance(value, dict):
        result: set[str] = set()
        for item in value.values():
            result.update(scalar_strings(item))
        return result
    if isinstance(value, list):
        result = set()
        for item in value:
            result.update(scalar_strings(item))
        return result
    return set()


def canonical_compositions(value: list[dict[str, int]]) -> list[dict[str, int]]:
    order = {"genetic": 0, "chemical": 1, "biological": 2}
    normalized = [dict(sorted(item.items(), key=lambda pair: order[pair[0]])) for item in value]
    return sorted(normalized, key=lambda item: tuple((order[key], count) for key, count in item.items()))


def load_dataset_modalities() -> dict[str, list[str]]:
    result: dict[str, list[str]] = {}
    for path in sorted(DATASETS.glob("*.yaml")):
        record = load_plain(path)
        modalities = list(record.get("perturbation_modalities") or [])
        result[record["slug"]] = modalities
        for identifier in record.get("identifiers", []):
            result[identifier["identifier"]] = modalities
    return result


def inferred_compositions(
    context: dict[str, Any],
    *,
    dataset_modalities: dict[str, list[str]],
    key: str,
) -> list[dict[str, int]]:
    modality = context.pop("perturbation_modality", None)
    if modality in MODALITY_COMPOSITIONS:
        return deepcopy(MODALITY_COMPOSITIONS[modality])
    if modality != "mixed":
        raise ValueError(f"{key}: unsupported legacy perturbation modality {modality!r}")

    compositions: list[dict[str, int]] = []
    for dataset in context["datasets"]:
        modalities = dataset_modalities.get(dataset)
        if not modalities:
            raise ValueError(f"{key}: no modality evidence for dataset {dataset!r}")
        for item in modalities:
            if item == "mixed":
                raise ValueError(f"{key}: mixed dataset modality requires an explicit composition override")
            mapped = MODALITY_COMPOSITIONS.get(item)
            if not mapped:
                raise ValueError(f"{key}: unsupported dataset modality {item!r}")
            for composition in mapped:
                if composition not in compositions:
                    compositions.append(deepcopy(composition))
    return canonical_compositions(compositions)


def infer_target_context_data(legacy_target: str) -> str:
    if legacy_target == "unseen_context":
        return "controls_only"
    if legacy_target in {
        "unseen_perturbation",
        "unseen_combination",
        "unseen_dose",
        "unseen_time",
        "mixed",
    }:
        return "perturbation_responses_available"
    raise ValueError(f"unsupported legacy generalization target {legacy_target!r}")


def infer_axis_regime(details: str, axis: str) -> str:
    text = details.lower()
    if "interpol" in text or "intermediate" in text or "central" in text:
        return "interpolation"
    if axis == "dose" and any(token in text for token in ("highest", "higher-dose", "higher dose")):
        return "extrapolation"
    if axis == "time" and any(token in text for token in ("latest", "last time", "future")):
        return "extrapolation"
    return "position_unspecified"


def merge_override(context: dict[str, Any], override: dict[str, Any]) -> None:
    if "datasets" in override and "dataset_selections" not in override:
        context.pop("dataset_selections", None)
        context.pop("dataset_subsets", None)
    for field, value in override.items():
        context[field] = deepcopy(value)


def merge_nested_override(target: dict[str, Any], override: dict[str, Any]) -> None:
    """Merge a source-correction override without replacing unaffected nested fields."""
    for field, value in override.items():
        if isinstance(value, dict) and isinstance(target.get(field), dict):
            merge_nested_override(target[field], value)
        else:
            target[field] = deepcopy(value)


def validate_new_context(context: dict[str, Any], *, key: str) -> None:
    legacy = {"perturbation_modality", "generalization_target"} & context.keys()
    if legacy:
        raise ValueError(f"{key}: legacy task fields remain: {sorted(legacy)}")
    compositions = context.get("intervention_compositions")
    if not isinstance(compositions, list) or not compositions:
        raise ValueError(f"{key}: intervention_compositions must be a non-empty list")
    signatures: set[tuple[tuple[str, int], ...]] = set()
    for composition in compositions:
        if not isinstance(composition, dict) or not composition:
            raise ValueError(f"{key}: every intervention composition must be a non-empty mapping")
        if set(composition) - COMPONENT_KINDS:
            raise ValueError(f"{key}: invalid intervention component kind")
        if any(not isinstance(value, int) or isinstance(value, bool) or value <= 0 for value in composition.values()):
            raise ValueError(f"{key}: intervention composition counts must be positive integers")
        signature = tuple(sorted(composition.items()))
        if signature in signatures:
            raise ValueError(f"{key}: duplicate intervention composition")
        signatures.add(signature)
    if len(compositions) > 1 and context.get("composition_reporting") != "pooled":
        raise ValueError(f"{key}: multiple compositions require composition_reporting: pooled")
    if len(compositions) == 1 and context.get("composition_reporting") is not None:
        raise ValueError(f"{key}: composition_reporting only applies to plural compositions")
    if context.get("target_context_data") not in TARGET_CONTEXT_VALUES:
        raise ValueError(f"{key}: invalid target_context_data")

    support = context.get("target_context_combination_component_support")
    if support is not None:
        if len(compositions) != 1 or sum(compositions[0].values()) <= 1:
            raise ValueError(f"{key}: combination support requires one combinatorial composition")
        available = support.get("available") if isinstance(support, dict) else None
        if not isinstance(available, dict) or set(available) != set(compositions[0]):
            raise ValueError(f"{key}: support must explicitly cover every target component kind")
        for kind, count in available.items():
            if not isinstance(count, int) or isinstance(count, bool) or count < 0:
                raise ValueError(f"{key}: support counts must be non-negative integers")
            if count > compositions[0][kind]:
                raise ValueError(f"{key}: support exceeds the target composition")

    for field in ("dose_generalization", "time_generalization"):
        value = context.get(field)
        if value is not None and value not in ORDERED_AXIS_VALUES:
            raise ValueError(f"{key}: invalid {field}")
    for field in ("split_provenance", "external_training_provenance"):
        value = context.get(field)
        if value is not None and (not isinstance(value, str) or not value.strip()):
            raise ValueError(f"{key}: {field} must be non-empty free text")


def transform_context(
    record_name: str,
    source: dict[str, Any],
    *,
    dataset_modalities: dict[str, list[str]],
    pilot_paper: dict[str, Any],
    plan: dict[str, Any],
    replacement_override: dict[str, Any] | None = None,
) -> dict[str, Any]:
    context = deepcopy(source)
    key = context_key(record_name, source["id"])
    legacy_target = context.pop("generalization_target", None)
    if legacy_target is None:
        # Idempotent validation of an already migrated context.
        validate_new_context(context, key=key)
        return context

    override: dict[str, Any] = {}
    override.update(deepcopy(pilot_paper.get("overrides", {}).get(source["id"], {})))
    override.update(deepcopy(plan.get("composition_overrides", {}).get(key, {})))
    target_override = plan.get("target_context_overrides", {}).get(key)
    if target_override:
        override["target_context_data"] = target_override
    override.update(deepcopy(plan.get("context_overrides", {}).get(key, {})))
    if replacement_override:
        override.update(deepcopy(replacement_override))

    if "intervention_compositions" in override:
        context.pop("perturbation_modality", None)
        compositions = canonical_compositions(override["intervention_compositions"])
    else:
        compositions = inferred_compositions(context, dataset_modalities=dataset_modalities, key=key)
    context["intervention_compositions"] = compositions

    target_data = override.get("target_context_data")
    if target_data is None:
        target_data = pilot_paper.get("overrides", {}).get(source["id"], {}).get("target_context_data")
    if target_data is None and pilot_paper:
        target_data = pilot_paper.get("default_target_context_data")
    context["target_context_data"] = target_data or infer_target_context_data(legacy_target)

    details = str(context.get("details") or "")
    if legacy_target == "unseen_dose" and "dose_generalization" not in override:
        context["dose_generalization"] = infer_axis_regime(details, "dose")
    if legacy_target == "unseen_time" and "time_generalization" not in override:
        context["time_generalization"] = infer_axis_regime(details, "time")

    lower_details = details.lower()
    if "split_provenance" not in override and any(token in lower_details for token in ("scaffold", "mechanism-of-action", "mechanism of action", "leave-one-moa")):
        context["split_provenance"] = details
    if "external_training_provenance" not in override and "pretrain" in lower_details and any(token in lower_details for token in ("remove", "exclude", "absent")):
        context["external_training_provenance"] = details

    merge_override(context, override)
    context["intervention_compositions"] = canonical_compositions(context["intervention_compositions"])
    if len(context["intervention_compositions"]) > 1:
        context.setdefault("composition_reporting", "pooled")
    validate_new_context(context, key=f"{record_name}/{context['id']}")
    return context


def migrate_record(
    record_name: str,
    record: dict[str, Any],
    *,
    dataset_modalities: dict[str, list[str]],
    pilot: dict[str, Any],
    plan: dict[str, Any],
    externally_referenced_evidence: set[str],
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    pilot_paper = pilot.get("papers", {}).get(record_name, {})
    plan_exclusions = plan.get("exclude_contexts", {})
    plan_admissions = plan.get("admit_contexts", {})
    plan_replacements = plan.get("replace_contexts", {})
    plan_protocol_exclusions = plan.get("exclude_protocols", {})
    plan_protocol_overrides = plan.get("protocol_overrides", {})
    new_contexts: list[dict[str, Any]] = []
    context_map: dict[str, list[str]] = {}
    ledger: list[dict[str, Any]] = []

    for source in record.get("contexts", []):
        source_id = source["id"]
        key = context_key(record_name, source_id)
        legacy_modality = source.get("perturbation_modality", "")
        legacy_target = source.get("generalization_target", "")

        pilot_exclusion = pilot_paper.get("exclude", {}).get(source_id)
        plan_exclusion = plan_exclusions.get(key)
        plan_admission = plan_admissions.get(key)
        pilot_replacement = pilot_paper.get("replace", {}).get(source_id)
        plan_replacement = plan_replacements.get(key)
        if pilot_replacement and plan_replacement:
            raise ValueError(f"{key}: replacement configured in both pilot and production plan")
        replacement = pilot_replacement or plan_replacement
        if (pilot_exclusion or plan_exclusion) and (plan_admission or replacement):
            raise ValueError(f"{key}: context cannot be both excluded and explicitly admitted")

        unclear = any(phrase in str(source.get("details") or "") for phrase in UNCLEAR_SPLIT_PHRASES)
        explicitly_resolved = bool(plan_admission or replacement)
        if pilot_exclusion or plan_exclusion or (unclear and not explicitly_resolved):
            disposition = "exclude" if pilot_exclusion else (plan_exclusion or {}).get("disposition", "review")
            reason = pilot_exclusion or (plan_exclusion or {}).get("reason") or "Condition-disjointness is not established by the currently curated evidence."
            context_map[source_id] = []
            ledger.append({
                "source_record": record_name,
                "source_context_id": source_id,
                "legacy_perturbation_modality": legacy_modality,
                "legacy_generalization_target": legacy_target,
                "action": disposition,
                "target_context_ids": [],
                "rationale": reason,
            })
            continue

        if replacement:
            targets: list[str] = []
            for item in replacement["contexts"]:
                transformed = transform_context(
                    record_name,
                    source,
                    dataset_modalities=dataset_modalities,
                    pilot_paper=pilot_paper,
                    plan=plan,
                    replacement_override=item,
                )
                new_contexts.append(transformed)
                targets.append(transformed["id"])
            context_map[source_id] = targets
            ledger.append({
                "source_record": record_name,
                "source_context_id": source_id,
                "legacy_perturbation_modality": legacy_modality,
                "legacy_generalization_target": legacy_target,
                "action": "split" if len(targets) > 1 else "replace",
                "target_context_ids": targets,
                "rationale": replacement["rationale"],
            })
            continue

        transformed = transform_context(
            record_name,
            source,
            dataset_modalities=dataset_modalities,
            pilot_paper=pilot_paper,
            plan=plan,
        )
        new_contexts.append(transformed)
        context_map[source_id] = [transformed["id"]]
        ledger.append({
            "source_record": record_name,
            "source_context_id": source_id,
            "legacy_perturbation_modality": legacy_modality,
            "legacy_generalization_target": legacy_target,
            "action": "retain",
            "target_context_ids": [transformed["id"]],
            "rationale": (
                plan_admission["rationale"]
                if isinstance(plan_admission, dict)
                else plan_admission
            ) if plan_admission else "Translated into the production task taxonomy.",
        })

    ids = [item["id"] for item in new_contexts]
    if len(ids) != len(set(ids)):
        raise ValueError(f"{record_name}: migration creates duplicate context IDs")

    migrated = deepcopy(record)
    migrated["contexts"] = new_contexts
    kept_protocols: list[dict[str, Any]] = []
    removed_protocol_ids: set[str] = set()
    for protocol in migrated.get("protocols", []):
        protocol_key = f"{record_name}/{protocol['id']}"
        if protocol_key in plan_protocol_exclusions:
            removed_protocol_ids.add(protocol["id"])
            continue
        if protocol_key in plan_protocol_overrides:
            merge_nested_override(protocol, plan_protocol_overrides[protocol_key])
        mapped: list[str] = []
        for old_id in protocol["contexts"]:
            mapped.extend(context_map.get(old_id, [old_id]))
        protocol["contexts"] = stable_unique(mapped)
        if protocol["contexts"]:
            kept_protocols.append(protocol)
        else:
            removed_protocol_ids.add(protocol["id"])
    migrated["protocols"] = kept_protocols

    kept_pipelines: list[dict[str, Any]] = []
    removed_pipeline_ids: set[str] = set()
    for pipeline in migrated.get("reporting_pipelines", []):
        input_field = "input_protocol_ids" if "input_protocol_ids" in pipeline else "inputs"
        inputs = [item for item in pipeline[input_field] if item not in removed_protocol_ids]
        pipeline[input_field] = inputs
        if inputs:
            kept_pipelines.append(pipeline)
        else:
            removed_pipeline_ids.add(pipeline["id"])
    migrated["reporting_pipelines"] = kept_pipelines

    for evidence in migrated.get("evidence", []):
        if "context_ids" in evidence:
            evidence["context_ids"] = stable_unique([
                new_id
                for old_id in evidence["context_ids"]
                for new_id in context_map.get(old_id, [old_id])
            ])
        if "protocol_ids" in evidence:
            evidence["protocol_ids"] = [item for item in evidence["protocol_ids"] if item not in removed_protocol_ids]
        if "reporting_pipeline_ids" in evidence:
            evidence["reporting_pipeline_ids"] = [item for item in evidence["reporting_pipeline_ids"] if item not in removed_pipeline_ids]

    # Excluded/review contexts can remove every consumer of an evidence item.
    # Keep evidence used anywhere else in the record or by reporting-tier rules,
    # and prune only items that became genuinely orphaned through migration.
    evidence_consumers = {
        key: value for key, value in migrated.items() if key != "evidence"
    }
    referenced_evidence = scalar_strings(evidence_consumers)
    referenced_evidence.update(externally_referenced_evidence)
    migrated["evidence"] = [
        item for item in migrated.get("evidence", [])
        if item["id"] in referenced_evidence
    ]

    valid_contexts = set(ids)
    for protocol in migrated.get("protocols", []):
        if not protocol["contexts"] or set(protocol["contexts"]) - valid_contexts:
            raise ValueError(f"{record_name}/{protocol['id']}: invalid migrated context linkage")
    return migrated, ledger


def write_roundtrip(path: Path, value: dict[str, Any]) -> None:
    rendered = yaml.dump(
        value,
        Dumper=MigrationDumper,
        allow_unicode=True,
        sort_keys=False,
        width=110,
    )
    rendered = "\n".join(line.rstrip() for line in rendered.splitlines()) + "\n"
    path.write_text(rendered, encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="rewrite canonical records and the migration ledger")
    args = parser.parse_args()

    plan = load_plain(PLAN_PATH)
    pilot = load_plain(PILOT_PATH)
    dataset_modalities = load_dataset_modalities()
    reporting_tiers = load_plain(REPORTING_TIERS_PATH)
    reporting_evidence: dict[str, set[str]] = {}
    for rule in reporting_tiers.get("rules", []):
        reporting_evidence.setdefault(rule["paper"], set()).update(rule.get("evidence", []))
    migrated_records: list[tuple[Path, dict[str, Any]]] = []
    ledger: list[dict[str, Any]] = []
    failures: list[str] = []
    source_contexts = 0
    legacy_contexts = 0

    for path in sorted(RECORDS.glob("*.yaml")):
        record = load_roundtrip(path)
        source_contexts += len(record.get("contexts", []))
        legacy_contexts += sum(
            "perturbation_modality" in context or "generalization_target" in context
            for context in record.get("contexts", [])
        )
        try:
            migrated, entries = migrate_record(
                path.stem,
                record,
                dataset_modalities=dataset_modalities,
                pilot=pilot,
                plan=plan,
                externally_referenced_evidence=reporting_evidence.get(path.stem, set()),
            )
            migrated_records.append((path, migrated))
            ledger.extend(entries)
        except ValueError as error:
            failures.append(str(error))

    if failures:
        print("Migration is blocked by unresolved contexts:")
        for failure in failures:
            print(f"- {failure}")
        return 1

    actions = Counter(item["action"] for item in ledger)
    target_contexts = sum(len(record.get("contexts", [])) for _, record in migrated_records)
    target_protocols = sum(len(record.get("protocols", [])) for _, record in migrated_records)
    print(f"Validated {len(migrated_records)} records and {source_contexts} source contexts")
    print(f"Migration actions: {dict(sorted(actions.items()))}")
    print(f"Result: {target_contexts} canonical contexts and {target_protocols} protocols")

    changed_records = sum(
        record != load_roundtrip(path) for path, record in migrated_records
    )
    if args.write and legacy_contexts == 0 and changed_records == 0:
        print("Canonical records already use task taxonomy v2; no files written")
        return 0

    if args.write:
        written_records = 0
        for path, record in migrated_records:
            current = load_roundtrip(path)
            if record != current:
                write_roundtrip(path, record)
                written_records += 1
        if legacy_contexts:
            ledger_document = {
                "schema_version": 1,
                "generated_on": date.today().isoformat(),
                "status": "production task-taxonomy migration ledger",
                "counts": {
                    "source_contexts": source_contexts,
                    "target_contexts": target_contexts,
                    **dict(sorted(actions.items())),
                },
                "contexts": ledger,
            }
            write_roundtrip(LEDGER_PATH, ledger_document)
            print(f"Wrote {written_records} changed records and {LEDGER_PATH.relative_to(ROOT)}")
        else:
            print(f"Wrote {written_records} post-migration cleanup records; preserved the migration ledger")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
