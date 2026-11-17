"""Reproduce the complete legacy-to-v2 dataset-catalog migration.

This historical migration is intentionally self-contained. Dataset identity
metadata is reviewed explicitly below; bibliographic URLs are resolved from the
authoritative sanitized ``database/work_registry.json`` rather than generated
public assets or downstream evaluation records. The script also converts the
two former collection-like legacy records, completes the pre-existing
Replogle–Nadig collection, installs the reconciled scoped aliases, and removes
the contradictory unused IFN-gamma orphan.

The default mode only upgrades legacy records and applies the explicit catalog
reconciliations. ``--rewrite-existing`` reapplies the reviewed metadata to the
34 migrated records, which is useful for auditing a migration result.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[2]
DATASETS = ROOT / "database" / "datasets"
WORK_REGISTRY = ROOT / "database" / "work_registry.json"


def metadata(
    year: int | None,
    organism: int,
    modalities: list[str],
    cell_system: str,
    *source_urls: str,
) -> dict[str, Any]:
    return {
        "source_year": year,
        "organism_taxonomy_ids": [organism],
        "perturbation_modalities": modalities,
        "cell_system": cell_system,
        "source_urls": list(source_urls),
    }


# These are dataset properties, not values inferred from consuming benchmark
# contexts. A null year is retained only when no stable first public release is
# established by the catalog evidence.
DATASET_METADATA = {
    "adamson2016": metadata(2016, 9606, ["single_gene"], "K562 cell line under unfolded-protein-response perturbations", "https://doi.org/10.1016/j.cell.2016.11.048"),
    "arc_virtual_cell_challenge_2026": metadata(2026, 9606, ["single_gene"], "Multiple human cellular contexts in the 2026 Virtual Cell Challenge", "https://github.com/ArcInstitute/cell-eval2/blob/551849dc25354dff724edceb39a6108d997bf876/docs/vcc2026_metrics/vcc2026-metrics.md#L21-L98"),
    "blum2024_ici_myocarditis": metadata(2024, 9606, ["other"], "Peripheral-blood and intracardiac immune cells from human donors", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE228597"),
    "broad_obesity_adipocyte_crispr": metadata(None, 9606, ["single_gene"], "Human adipocyte-differentiation system", "https://www.ericandwendyschmidtcenter.org/cppc-challenges/obesity-machine-learning-competition-tackling-metabolic-diseases"),
    "cancer_immunotherapy_tcell_screen1": metadata(2026, 10090, ["single_gene"], "Mouse CD8-positive T cells in a melanoma model", "https://www.biorxiv.org/content/10.64898/2026.05.21.726863v1"),
    "cancer_immunotherapy_tcell_screen2": metadata(2026, 10090, ["single_gene"], "Mouse CD8-positive T-cell validation screen in a melanoma model", "https://www.biorxiv.org/content/10.64898/2026.05.21.726863v1"),
    "cao2020_a549_dex_timecourse": metadata(2020, 9606, ["single_compound"], "A549 cells treated with dexamethasone across time", "https://doi.org/10.1038/s41587-020-0480-9", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE131087"),
    "cui2024_immune_dictionary": metadata(2024, 10090, ["cytokine"], "Wild-type mouse skin-draining lymph-node immune cells exposed in vivo to cytokines", "https://doi.org/10.1038/s41586-023-06816-9", "https://singlecell.broadinstitute.org/single_cell/study/SCP2554"),
    "cupaioli2026_leukodystrophy_organoids": metadata(2026, 9606, ["single_gene"], "Human brain organoids across leukodystrophy genotypes", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE352660"),
    "ding_pbmc_bench": metadata(2019, 9606, ["other"], "Unperturbed human PBMC aliquots profiled across sequencing platforms", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE132044", "https://doi.org/10.1038/s41587-020-0465-8"),
    "dixit2016": metadata(2016, 9606, ["single_gene", "gene_combination"], "K562 cell line", "https://doi.org/10.1016/j.cell.2016.11.038"),
    "dong_cytokines": metadata(2025, 9606, ["cytokine"], "Primary human immune cells exposed to single and combined cytokine conditions", "https://www.biorxiv.org/content/10.1101/2025.11.21.689783v2"),
    "gasperini2019_k562_enhancer_crispri": metadata(2019, 9606, ["single_gene"], "K562 cell line", "https://doi.org/10.1016/j.cell.2018.11.029"),
    "jiang2026_pbmc_drug_dosage_combinations": metadata(2026, 9606, ["compound_combination"], "Primary human PBMCs exposed to immunomodulatory drug combinations", "https://www.cell.com/cell/abstract/S0092-8674(26)00463-0"),
    "kang2018_pbmc_ifnb": metadata(2018, 9606, ["cytokine"], "Primary human PBMCs from multiple donors exposed to interferon-beta", "https://doi.org/10.1038/nbt.4042", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE96583"),
    "li2023_choose_organoid": metadata(2023, 9606, ["single_gene"], "Human mosaic brain organoids", "https://doi.org/10.5281/zenodo.7083558"),
    "lincs_l1000_level5": metadata(2017, 9606, ["single_compound"], "Human cell lines in the LINCS L1000 compendium", "https://clue.io/connectopedia/lincs_cmap_data", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE92742"),
    "lincs_l1000_phase1_level3": metadata(2017, 9606, ["single_compound"], "Human cell lines in LINCS L1000 Phase I", "https://clue.io/connectopedia/lincs_cmap_data", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE92742"),
    "maynard2020_egfr_lung_cancer": metadata(2020, 9606, ["other"], "Human metastatic lung-cancer biopsies before and during targeted therapy", "https://doi.org/10.1016/j.cell.2020.07.017", "https://www.ncbi.nlm.nih.gov/bioproject/PRJNA591860"),
    "mcfarland2020_mixseq": metadata(2020, 9606, ["single_compound"], "Human cancer cell lines in the MIX-Seq screen", "https://doi.org/10.1038/s41467-020-17440-w"),
    "myllia_target_cell_crispri_2026": metadata(2026, 9606, ["single_gene"], "Undisclosed human target cell type in the Echoes of Silenced Genes challenge", "https://www.kaggle.com/competitions/echoes-of-silenced-genes"),
    "pan2026_hesc_crispri": metadata(2026, 9606, ["single_gene"], "H1 human embryonic stem cells", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE295214"),
    "perttf_crispri_validation": metadata(2026, 9606, ["single_gene"], "Human induced pluripotent stem cells", "https://www.biorxiv.org/content/10.64898/2026.03.12.711379v1"),
    "perttf_pancreas_knockout_village": metadata(2026, 9606, ["single_gene"], "Human pluripotent-stem-cell pancreatic differentiation system", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE313516", "https://www.biorxiv.org/content/10.64898/2026.03.12.711379v1"),
    "perturbase_cross_patient": metadata(2026, 9606, ["mixed"], "Human patient-derived cells in the PerturBase CrossPatient benchmark", "http://arxiv.org/abs/2605.16104"),
    "perturbgen_hspc_tf_knockout": metadata(2026, 9606, ["single_gene"], "Primary human hematopoietic stem and progenitor cells", "https://www.biorxiv.org/content/10.64898/2026.03.04.709254v1"),
    "replogle2020_crispra_multiplexing": metadata(2020, 9606, ["single_gene"], "K562 cell line", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSM4367986"),
    "replogle2020_crispri_multiplexing": metadata(2020, 9606, ["single_gene"], "K562 cell line", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSM4367985"),
    "santinha2023_mouse_brain_aav_perturbseq": metadata(2023, 10090, ["single_gene"], "Adult mouse prefrontal-cortex nuclei across neuronal and glial cell types", "https://doi.org/10.1038/s41586-023-06570-y", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE236519"),
    "scdeft_ibd_atlas": metadata(2026, 9606, ["single_compound", "mixed"], "Human intestinal cells from longitudinal inflammatory-bowel-disease cohorts", "https://doi.org/10.48550/arXiv.2609.10831"),
    "schiebinger_reprogramming": metadata(2019, 10090, ["other"], "Mouse embryonic fibroblast reprogramming time course", "https://doi.org/10.1016/j.cell.2019.01.006"),
    "schnitzler2024_cad_endothelial_crispri": metadata(2024, 9606, ["single_gene"], "Telomerase-immortalized human aortic endothelial cells (teloHAECs)", "https://doi.org/10.1038/s41586-023-07022-x", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE210522"),
    "tahoe100m": metadata(2025, 9606, ["single_compound"], "Human cancer cell lines exposed to small molecules", "https://www.tahoelabs.ai/news/open-sourcing-tahoe-100m", "https://huggingface.co/datasets/tahoebio/Tahoe-100M"),
    "well_temp_seq_hct116_decitabine": metadata(2022, 9606, ["single_compound"], "HCT116 cells treated with decitabine across time", "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE194357"),
}

CANONICAL_RENAMES = {
    "santinha2023_mouse_epithelial_crispr": "santinha2023_mouse_brain_aav_perturbseq",
}

NAME_OVERRIDES = {
    "cao2020_a549_dex_timecourse": {
        "notes": "PertDiffBench trains temporal-imputation models on 0, 2, 8, and 10 hours and evaluates the held-out 4- and 6-hour response states from the sci-fate A549 dexamethasone time course.",
    },
    "santinha2023_mouse_brain_aav_perturbseq": {
        "short_name": "Santinha 2023 mouse-brain AAV-Perturb-seq",
        "name": "Santinha 2023 · Adult mouse-brain AAV-Perturb-seq screen",
        "notes": "In vivo AAV-mediated CRISPR editing and CRISPRi screen of 22q11.2 genes in adult mouse prefrontal cortex. The former epithelial description was scientifically incorrect and has been replaced while retaining its identifier as a deprecated alias.",
    },
}


COLLECTION_METADATA = {
    "replogle_nadig_four_cell_lines": {
        "short_name": "Replogle–Nadig four-line collection",
        "name": "Replogle–Nadig · Four-cell-line essential-gene CRISPRi collection",
        "source_year": None,
        "organism_taxonomy_ids": [9606],
        "perturbation_modalities": ["single_gene"],
        "cell_system": "K562, RPE1, HepG2, and Jurkat cell lines",
        "collection_id": "replogle_nadig_essential_collection",
        "constituent_dataset_ids": [
            "replogle2022_k562_essential",
            "replogle2022_rpe1_essential",
            "nadig2025_hepg2",
            "nadig2025_jurkat",
        ],
        "constituent_scope": "complete",
        "collection_details": "Processed benchmark collection joining four separately registered essential-gene CRISPRi screens. Scores may be reported on the complete collection or on a selected constituent, as specified by each context.",
        "source_urls": [
            "https://doi.org/10.1016/j.cell.2022.05.013",
            "https://doi.org/10.1038/s41588-025-02169-3",
        ],
    },
    "strand_perturbqa_combined": {
        "short_name": "STRAND Combined PerturbQA",
        "name": "STRAND · Combined PerturbQA collection",
        "source_year": None,
        "organism_taxonomy_ids": [9606],
        "perturbation_modalities": ["single_gene"],
        "cell_system": "K562, Jurkat, and RPE1 cell lines",
        "constituent_dataset_ids": [
            "replogle2022_k562_gwps",
            "nadig2025_jurkat",
            "replogle2022_rpe1_essential",
        ],
        "constituent_scope": "complete",
        "collection_details": "STRAND-specific union of three registered source screens. Joint-population metrics are computed on the pooled 2,000-control-HVG representation rather than separately for each constituent screen.",
        "source_urls": ["http://arxiv.org/abs/2602.10156"],
        "identifiers": [{
            "identifier": "combined",
            "relation": "alias_of",
            "source_work_ids": ["lit_01M5Y5BQYZ50WBXMAK25R4NK3H"],
            "details": "STRAND source-reported name for its pooled three-screen collection.",
            "evidence_urls": ["http://arxiv.org/abs/2602.10156"],
        }],
        "notes": "Model-specific pooled evaluation resource. Its collection identity preserves the three constituent screens rather than treating their union as another experimental dataset.",
    },
    "scdrugperturb_bench": {
        "short_name": "scDrugPerturb-Bench",
        "name": "scDrugPerturb-Bench · Source-integrated drug-response collection",
        "source_year": None,
        "organism_taxonomy_ids": [9606],
        "perturbation_modalities": ["single_compound"],
        "cell_system": "Human cell lines, primary cultures, organoids, patient samples, and patient-derived xenografts",
        "constituent_dataset_ids": [],
        "constituent_scope": "partial",
        "collection_details": "Integrated benchmark containing 181 matched control/drug datasets from 93 studies. The constituent source datasets have not all been registered as standalone Atlas datasets, so the local member list is explicitly partial.",
        "source_urls": ["https://www.biorxiv.org/content/10.64898/2026.08.19.745729v2"],
        "notes": "Source-integrated benchmark resource. Collection status prevents its 93 studies from being mistaken for one experimentally distinct screen.",
    },
}


SCOPED_ALIASES = {
    "kang2018_pbmc_ifnb": {
        "identifier": "pbmc_zheng",
        "relation": "alias_of",
        "source_work_ids": ["lit_01M5Y5BQYZ59J9JH0XRJ6KXAEC"],
        "details": "scPerb's misleading label for its 16,893-cell study split. Released H5AD metadata and observation names identify it as a repartition of the Kang et al. PBMC cells.",
        "evidence_urls": ["https://github.com/QSong-github/scPerb/blob/9253f10300cfbcb687384083ffdb14f4223ed931/DataDownloader.py"],
    },
    "replogle2022_k562_gwps": {
        "identifier": "replogle_unspecified",
        "relation": "alias_of",
        "source_work_ids": [
            "lit_01M5Y5BQYY51GNJVBJ6E66V02J",
            "lit_01M5Y5BQYYZ3VACNNE9B1HJKRN",
        ],
        "details": "CRADLE-VAE and GPerturb source label for the SAMS-VAE strong-effect filtered form of the Replogle 2022 K562 genome-wide CRISPRi screen.",
        "evidence_urls": ["https://github.com/insitro/sams-vae/blob/10d781c9595b38e434f00b5670c1deb15ffaf632/sams_vae/data/replogle/replogle_filtered_preprocessing.ipynb"],
    },
}

ADDITIONAL_ALIASES = [
    (
        "cao2020_a549_dex_timecourse",
        {
            "identifier": "a549_time_resolved",
            "relation": "alias_of",
            "details": "PertDiffBench label for the Cao et al. sci-fate A549 dexamethasone time course sampled at 0, 2, 4, 6, 8, and 10 hours.",
            "evidence_urls": ["https://doi.org/10.1038/s41587-020-0480-9"],
        },
    ),
    (
        "cui2024_immune_dictionary",
        {
            "identifier": "immune_dictionary",
            "relation": "alias_of",
            "details": "Short benchmark label for the 17-cell-type by 86-cytokine mouse immune-response atlas.",
            "evidence_urls": ["https://doi.org/10.1038/s41586-023-06816-9"],
        },
    ),
    (
        "schnitzler2024_cad_endothelial_crispri",
        {
            "identifier": "cad_perturb_seq",
            "relation": "alias_of",
            "details": "Short source label used by GeoSinkhorn Flow for the Schnitzler et al. teloHAEC CRISPRi screen.",
            "evidence_urls": ["https://doi.org/10.1038/s41586-023-07022-x"],
        },
    ),
    (
        "santinha2023_mouse_brain_aav_perturbseq",
        {
            "identifier": "santinhaplatt2023",
            "relation": "alias_of",
            "source_work_ids": ["lit_01M6NWCSBHGKDY2NB7QE8XY40T"],
            "details": "CytoWave evaluation-dataset identifier for the Santinha-Platt AAV-Perturb-seq screen.",
            "evidence_urls": ["https://doi.org/10.1038/s41586-023-06570-y"],
        },
    ),
    (
        "santinha2023_mouse_brain_aav_perturbseq",
        {
            "identifier": "santinha2023_mouse_epithelial_crispr",
            "relation": "alias_of",
            "details": "Deprecated Atlas identifier whose epithelial label was incorrect; retained for traceability.",
            "evidence_urls": ["https://doi.org/10.1038/s41586-023-06570-y"],
        },
    ),
]

USED_BY_ADDITIONS = {
    "replogle2022_k562_gwps": [
        {"work_id": "lit_01M5Y5BQYY51GNJVBJ6E66V02J", "citekey": "cradleVAE"},
        {"work_id": "lit_01M5Y5BQYYZ3VACNNE9B1HJKRN", "citekey": "gperturb"},
    ],
}

ALIAS_EVIDENCE_ADDITIONS = {
    ("replogle2022_k562_gwps", "replogle_filtered"): [
        "https://github.com/dmis-lab/CRADLE-VAE/blob/e269dde72944d89e999da57d7a33666fd522bbfa/cradle_vae/data/replogle/download.py",
        "https://github.com/hwxing3259/GPerturb/blob/05d5a431413ff9dc443c82b994b571ecc563426d/numerical_examples/Replogle_GPerturb.ipynb",
    ],
}


def unique(values: list[str | None]) -> list[str]:
    return list(dict.fromkeys(value for value in values if value))


def load_work_urls() -> dict[str, str]:
    document = json.loads(WORK_REGISTRY.read_text())
    if document.get("schema_version") != 1:
        raise RuntimeError("Unsupported work registry schema")
    urls: dict[str, str] = {}
    for work in document.get("works", []):
        url = work.get("url") or (
            f"https://doi.org/{work['doi']}" if work.get("doi") else None
        )
        if url:
            urls[work["work_id"]] = url
    return urls


def write_if_changed(path: Path, record: dict[str, Any]) -> bool:
    rendered = yaml.safe_dump(record, sort_keys=False, allow_unicode=True)
    if path.exists() and path.read_text() == rendered:
        return False
    path.write_text(rendered)
    return True


def upgrade_dataset(
    path: Path,
    item: dict[str, Any],
    *,
    work_urls: dict[str, str],
    rewrite_existing: bool,
) -> bool:
    slug = item["slug"]
    if slug not in DATASET_METADATA:
        return False
    if item.get("schema_version") == 2 and not rewrite_existing:
        return False
    reviewed = DATASET_METADATA[slug]
    origin_urls = [work_urls.get(work["work_id"]) for work in item.get("originating_papers", [])]
    upgraded = {
        "schema_version": 2,
        "record_kind": "dataset",
        "slug": slug,
        "short_name": item.get("short_name") or item["name"],
        "name": item["name"],
        "status": "canonical",
        **reviewed,
        "source_urls": unique(reviewed["source_urls"] + origin_urls),
    }
    for key in (
        "named_subsets",
        "used_by_papers",
        "originating_papers",
        "identifiers",
        "related_datasets",
        "notes",
    ):
        if key in item:
            upgraded[key] = item[key]
    upgraded.update(NAME_OVERRIDES.get(slug, {}))
    upgraded.setdefault("used_by_papers", [])
    upgraded.setdefault("originating_papers", [])
    return write_if_changed(path, upgraded)


def upgrade_collection(path: Path, item: dict[str, Any]) -> bool:
    slug = item["slug"]
    metadata_fields = COLLECTION_METADATA.get(slug)
    if metadata_fields is None:
        return False
    upgraded = {
        "schema_version": 2,
        "record_kind": "collection",
        "slug": slug,
        **metadata_fields,
        "status": "canonical",
    }
    for key in ("used_by_papers", "originating_papers", "identifiers", "notes"):
        if key in item and key not in metadata_fields:
            upgraded[key] = item[key]
    upgraded.setdefault("used_by_papers", [])
    upgraded.setdefault("originating_papers", [])
    return write_if_changed(path, upgraded)


def install_alias(slug: str, alias: dict[str, Any]) -> bool:
    path = DATASETS / f"{slug}.yaml"
    record = yaml.safe_load(path.read_text())
    identifiers = record.setdefault("identifiers", [])
    existing = next(
        (item for item in identifiers if item.get("identifier") == alias["identifier"]),
        None,
    )
    if existing == alias:
        identifiers.sort(key=lambda item: item["identifier"])
        return write_if_changed(path, record)
    if existing is not None:
        identifiers[identifiers.index(existing)] = alias
    else:
        identifiers.append(alias)
    identifiers.sort(key=lambda item: item["identifier"])
    return write_if_changed(path, record)


def install_dataset_reconciliations() -> int:
    changed = 0
    slugs = set(USED_BY_ADDITIONS) | {slug for slug, _ in ALIAS_EVIDENCE_ADDITIONS}
    for slug in sorted(slugs):
        path = DATASETS / f"{slug}.yaml"
        record = yaml.safe_load(path.read_text())
        used_by = record.setdefault("used_by_papers", [])
        for addition in USED_BY_ADDITIONS.get(slug, []):
            if addition not in used_by:
                used_by.append(addition)
        aliases = {
            item["identifier"]: item for item in record.get("identifiers", [])
        }
        for (target_slug, identifier), urls in ALIAS_EVIDENCE_ADDITIONS.items():
            if target_slug != slug:
                continue
            alias = aliases[identifier]
            alias["evidence_urls"] = unique(alias.get("evidence_urls", []) + urls)
        changed += int(write_if_changed(path, record))
    return changed


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--rewrite-existing",
        action="store_true",
        help="reapply reviewed metadata to already-v2 migrated dataset records",
    )
    args = parser.parse_args()
    work_urls = load_work_urls()

    migrated = 0
    collections = 0
    for path in sorted(DATASETS.glob("*.yaml")):
        item = yaml.safe_load(path.read_text())
        original_path = path
        renamed_slug = CANONICAL_RENAMES.get(item["slug"])
        if renamed_slug:
            item["slug"] = renamed_slug
            path = DATASETS / f"{renamed_slug}.yaml"
        if item["slug"] in COLLECTION_METADATA:
            collections += int(upgrade_collection(path, item))
        else:
            migrated += int(
                upgrade_dataset(
                    path,
                    item,
                    work_urls=work_urls,
                    rewrite_existing=args.rewrite_existing,
                )
            )
        if original_path != path and path.exists():
            original_path.unlink()

    orphan = DATASETS / "ifng_pbmc_single_cell.yaml"
    removed_orphan = orphan.exists()
    if removed_orphan:
        orphan.unlink()

    aliases = sum(
        int(install_alias(slug, alias))
        for slug, alias in [*SCOPED_ALIASES.items(), *ADDITIONAL_ALIASES]
    )
    reconciliations = install_dataset_reconciliations()
    print(
        f"Migrated {migrated} datasets; updated {collections} collections; "
        f"installed {aliases} aliases; updated {reconciliations} reconciled "
        f"records; removed orphan: {removed_orphan}"
    )


if __name__ == "__main__":
    main()
