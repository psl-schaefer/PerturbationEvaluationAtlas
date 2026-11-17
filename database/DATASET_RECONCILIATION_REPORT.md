# Dataset identity and subset reconciliation

This report records the full-database reconciliation completed after the
Named-Subset pilot. The corresponding `database/datasets/*.yaml` records are
the authoritative mapping source: every alias entry contains explanatory
details and one or more public evidence URLs.

## Adopted model

- One Canonical Dataset represents one experimentally distinct screen.
- A Named Subset is an evidence-backed, reusable biological grouping within a
  dataset. Named Subsets may overlap and may optionally declare containment.
- An Evaluation Subset is a paper-specific restriction recorded on an
  Evaluation Context. It includes benchmark splits, perturbation panels, doses,
  compounds, top-K selections, and processing restrictions.
- `complete`, `selected`, and `unknown` describe dataset coverage separately for
  every source-reported dataset in a context.
- `alias_of` is the only dataset-identity relation. Processing differences do
  not create a second identity relation.
- Canonical slugs normally use the year of the first identifiable public
  release or originating preprint; stable branded resource identifiers retain
  their public name while still recording a known `source_year`.

## Pilot validation

The model was validated on:

- `srivatsan2020_sciplex3`: A549, K562, and MCF7 Named Subsets;
- `kaggle2023_single_cell_perturbations`: B, T, NK, and myeloid cell subsets;
- `zhu2025_cd4_crispri`: resting, stimulated-8-hour, and
  stimulated-48-hour subsets;
- the five distinct X-Atlas/Pisces screens, including the reusable melanocyte
  progenitor subset of the iPSC Multi-Diff screen.

Forty-eight previously prose-only pilot contexts now carry structured
`dataset_selections`. Named subset IDs are used when the source establishes the
biological grouping; other exact restrictions remain verbatim in
`additional_subset_details`.

## Former provisional identifiers

The 62 identifiers present at the start of the full pass now resolve as follows.
The evidence for every resolved mapping is stored on the listed Canonical
Dataset record.

| Canonical Dataset | Resolved source-reported identifiers |
|---|---|
| `afriat2022_plasmodium_liver` | `afriat` |
| `chang2022_traceseq` | `chang_erlotinib`, `chang_gne104`, `chang_gne69` |
| `cook2020_emt_timecourse` | `cook_a549_emt`, `cook_emt` |
| `datlinger2017_jurkat_crispr` | `datlinger2017` |
| `datlinger2019_combinatorial_crispr` | `datlinger2021` |
| `frangieh2020_melanoma_perturb_citeseq` | `frangieh`, `frangieh2019_melanoma_ifng`, `frangieh2021`, `frangieh2021_melanoma_crispr`, `frangieh21`, `frangieh_coculture`, `frangieh_control`, `frangieh_ifng` |
| `freimer2021_primary_tcell_crispr` | `freimer` |
| `zhao2020_glioblastoma_drug_screen` | `glioblastoma_drug_screen`, `glioblastoma_gse148842`, `glioblastoma_panobinostat` |
| `wu2023_l008_cd4_crispr` | `graphvci_l008_crispr` |
| `hypermap2026_ipsc_ten_donors` | `hypermap_ipsc_ten_donors` |
| `jiang2024_signaling_perturbseq` | `jiang2024`, `jiang24` |
| `jost2019_k562_crispri_titration` | `jost2020` |
| `martinrufino2023_gata1_variants` | `martin_rufino_gata1_variants` |
| `arce2024_tcell_perturb_citeseq` | `maya_arce` |
| `mcfalinefigueroa2024_sciplex_gxe` | `mcfaline2019` (Kalygina-scoped), `mcfaline_figueroa23` |
| `nakatake2020_hesc_tf_overexpression` | `nakatake` |
| `ambrosia2025_nlmt_cx0001` | `nlmt_cx0001` |
| `papalexi2021_thp1_eccite` | `papalexi`, `papalexi2021` |
| `parekh2018_cellular_reprogramming` | `parekh` |
| `parse2024_pbmc_cytokines` | `parse_1m_cd4_memory`, `parse_pbmc` |
| `li2024_perturb_cmo_v1` | `perturb_cmo_v1` |
| `li2024_perturb_khp` | `perturb_khp` |
| `kang2018_pbmc_ifnb` | `pbmc_zheng` (scPerb-scoped) |
| `replogle2020_cholesterol_dna_repair_combinations` | `replogle2020_combination_screen` |
| `replogle_nadig_four_cell_lines` | DCM's `replogle_k562_unspecified` is preserved as a contextual label for the selected K562 arm, not registered as an alias of the collection. |
| `replogle2022_k562_gwps` | `replogle_unspecified` (CRADLE-VAE/GPerturb filtered release) |
| `schmidt2021_primary_tcell_crispra` | `schmidt`, `schmidt2022_crispra`, `schmidt_crispra` |
| `weinreb2018_statefate_cytokine` | `statefate` |
| `sunshine2022_sarscov2_crispri` | `sunshine2023` |
| `tahoe100m` | `tahoe100`, `tahoe100m_subset` |
| `nault2022_mouse_liver_tcdd` | `tcdd` |
| `joung2023_tf_atlas` | `tfatlas` |
| `tian2019_crispra` | `tian_activation`, `tian_crispra` |
| `tian2019_crispri` | `tian_crispri`, `tian_inhibition` |
| `ursu2020_tp53_kras_variants` | `ursu_tp53_kras_variants` |
| `arc2025_virtual_cell_challenge_h1` | `virtual_cell_challenge_2025` |
| `weinreb2018_invitro_differentiation` | `weinreb_cellot` |
| `wessels2023` | `wessels` |
| `xu2024` | `xu_crispr` |
| `yao2023_compressed_perturbseq` | `yao_unspecified` |

One label remains explicitly provisional because public evidence does not
establish one experimental identity: `otf`. The consolidated active and
record-level uncertainties are documented in `UNCERTAINTIES.md`.

## Count effects

- Pilot reconciliation: 5,394 → 5,378 generated protocol-context rows.
- Full provisional-identifier pass: 5,378 → 5,364 rows.
- Atomic Protocols remain 1,192. Evidence counts are generated from the current
  records; source-data inspection and the upstream SAMS-VAE preprocessing
  notebook now support the nontrivial reconciliations directly.
- Canonicalized paper counts in the common dataset–task strata are unchanged.

The reductions reflect aliases of one experiment being grouped under one
canonical context row. No Atomic Protocol or Evidence Record was removed.

## Catalog debt resolution

The former catalog debt has been addressed. All registered datasets now use
the v2 metadata schema. `replogle_nadig_four_cell_lines`,
`strand_perturbqa_combined`, and `scdrugperturb_bench` explicitly declare
`record_kind: collection`; complete collections list every registered member,
whereas scDrugPerturb-Bench declares a partial constituent registry for its 93
source studies. The unused `ifng_pbmc_single_cell` legacy entry was removed
because its IFN-gamma label contradicted its Kang IFN-beta provenance and no
AtomicProtocol context referenced it.
