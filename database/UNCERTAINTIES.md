# Canonical uncertainty report

This is the single human-readable uncertainty report for the public
evaluation-protocol database. The structured YAML records remain the
source of truth. Catalog-wide entries are generated from
`database/catalog_uncertainties.yaml`; the record-level appendix is
generated from explicit uncertainty fields in `database/records/*.yaml`.
Resolved history is kept in `database/DATASET_RECONCILIATION_REPORT.md`.

## Active dataset-identity uncertainty

### GrnPFN combination-screen panel

GrnPFN evaluates several genetic, drug-combination, and drug-gene screens. Their constituent identities must be reconciled individually before replacing this paper-local provisional collection.

### WFR-MFM synthetic perturbation benchmark

The WFR-MFM paper establishes a synthetic benchmark with 5,100 parameter-triplet conditions, but it does not define a biological organism or a separately archived dataset identity suitable for the canonical dataset schema.

### `otf` (AlphaCell)

AlphaCell describes OTF as a transcription-factor-overexpression corpus, but neither the paper nor a recoverable official code release identifies an accession or originating experiment. The label is insufficient to map it to the Joung TF Atlas or another public screen.

## Deferred catalog limitations

### X-Atlas/Pisces provenance

The five screens are scientifically distinguished and canonicalized, but no GEO, SRA, or BioProject accession has been recovered. The official Hugging Face release remains the deepest public provenance locator.

### sci-Plex-GxE scholarly link

Dataset identity is established by DOI 10.1016/j.xgen.2023.100487 and GEO GSE225775, but the originating paper still lacks an Atlas work_id link.

### DCM K562 processed artifact

DCM reports both the four-cell-line Replogle resource and a K562-only evaluation, but the paper and released repository do not expose the processed artifact needed to independently distinguish the exact K562 screen variant. The source label is therefore retained contextually rather than registered as an alias of the collection.

### Broad obesity challenge release year

The public challenge page establishes the adipocyte CRISPR resource but does not expose a stable dated release or originating scholarly work. Its source_year therefore remains null rather than being inferred from the date of a downstream benchmark.

## Record-level uncertainty index

Generated from **103 records** containing **534 flagged objects**:

- `confidence=uncertain`: 458
- `status=not_publicly_documented`: 30
- `status=unresolved`: 74

The index intentionally excludes `pipeline_completeness: partial`. Those
labels describe documentation coverage, not a discrete unresolved claim.

### [alphaCell.yaml](records/alphaCell.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[0]` — **status=unresolved** — The figure establishes profile-level comparison but the paper passage does not state the exact cell-to-condition aggregation or score reducer.
- `reporting_pipelines[1]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[2]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[3]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[4]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[5]` — **status=unresolved** — Direction classes are up- versus down-regulation; the treatment of unchanged genes and the exact top-DEG construction are not stated in the cited passage.

### [ambrosia.yaml](records/ambrosia.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [annFlux.yaml](records/annFlux.yaml)

- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [baiScLongBillionparameterFoundation2026.yaml](records/baiScLongBillionparameterFoundation2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — No target-specific handling appears in the released top-20 DE branch. Which branch supplied the reported scores remains unresolved.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — No target-specific handling appears in the released top-20 DE branch. Which branch supplied the reported scores remains unresolved.

### [broad_obesity_ml_competition_2025.yaml](records/broad_obesity_ml_competition_2025.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — In competitions/broad-obesity-1/scoring/scoring.py (lines 172-206), the scorer slices both observed and predicted matrices using the static mask gtruth_adata.uns['scoring_gene_mask'] embedded in the private evaluation file tf150_gtruth.h5ad without per-perturbation target removal, but the script that constructs scoring_gene_mask is not included in the repository.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — In competitions/broad-obesity-1/scoring/scoring.py (lines 172-206), the scorer slices both observed and predicted matrices using the static mask gtruth_adata.uns['scoring_gene_mask'] embedded in the private evaluation file tf150_gtruth.h5ad without per-perturbation target removal, but the script that constructs scoring_gene_mask is not included in the repository.

### [c3tl.yaml](records/c3tl.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [cellflow.yaml](records/cellflow.yaml)

- `reporting_pipelines[4]` — **status=not_publicly_documented** — The required score reduction could not be fully encoded.
- `reporting_pipelines[5]` — **status=not_publicly_documented** — The paper calls this latent-space energy distance. The pinned CellFlow metric implementation uses squared Euclidean pairwise costs and therefore reduces to twice squared distance between condition means. Exact averaging across cell lines, compounds, doses, and model runs is not publicly documented in the inspected figure sources.

### [chenHarmonisedBenchmarkingFoundation2026.yaml](records/chenHarmonisedBenchmarkingFoundation2026.yaml)

- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [cisTransCell.yaml](records/cisTransCell.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[0]` — **status=unresolved** — CisTransCell explicitly inherits the score definition, but its paper does not release the perturbation-level reducer; the row therefore does not borrow PRESCRIBE's code-backed aggregation as if it were executed unchanged.
- `reporting_pipelines[1]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[2]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[3]` — **status=unresolved** — The required score reduction could not be fully encoded.

### [clmX.yaml](records/clmX.yaml)

- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — Pinned cellstory/inference/inference_rna.py (lines 224-242) slices precomputed adata.uns['top_non_zero_de_20'] without evaluation-time target masking, but the pinned HIM-AIM/CLM-X repository omits the upstream script that constructs top_non_zero_de_20.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[10]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[11]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [compass.yaml](records/compass.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [condOT.yaml](records/condOT.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The paper states that top 50 marker genes per perturbation are selected from the 1,500-HVG Norman panel (or 1,000-HVG sci-Plex panel) via Scanpy rank_genes_groups against unperturbed controls, while the pinned metric helpers condot/losses/mmd.py and condot/losses/wasserstein.py score pre-sliced arrays.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The paper states that top 50 marker genes per perturbation are selected from the 1,500-HVG Norman panel (or 1,000-HVG sci-Plex panel) via Scanpy rank_genes_groups against unperturbed controls, while the pinned metric helpers condot/losses/mmd.py and condot/losses/wasserstein.py score pre-sliced arrays.
- `reporting_pipelines[0]` — **status=not_publicly_documented** — Mean across six RBF-kernel MMD estimates with gamma values 2, 1, 0.5, 0.1, 0.01, and 0.005. The public helper includes kernel diagonals; the paper instead calls the estimate unbiased. The final condition/split and replicate reduction is not publicly documented.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — Paper formula uses squared-Euclidean ground cost and epsilon=0.1. The released helper calls GeomLoss SamplesLoss(loss='sinkhorn', p=2, blur=0.1), whose default debiasing is not reconciled with the paper formula. The final condition/split and replicate reduction is not publicly documented.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — Euclidean distance between observed and predicted control-centered condition means. Because the identical control mean cancels, this equals Euclidean distance between the two uncentered condition means. The final dose and replicate reduction is not publicly documented.

### [cupaioliWhereSinglecellFoundation2026.yaml](records/cupaioliWhereSinglecellFoundation2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [davidReliFlowReliabilityCalibratedResidual2026.yaml](records/davidReliFlowReliabilityCalibratedResidual2026.yaml)

- `protocols[0]` — **confidence=uncertain** — Elementwise expression reconstruction error is reported without the cell-pairing rule required by MAE on two unpaired single-cell populations.
- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1]` — **confidence=uncertain** — Elementwise expression reconstruction error is reported without the cell-pairing rule required by MSE on two unpaired single-cell populations.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2]` — **confidence=uncertain** — Spearman gene-rank agreement is reported for differential-expression effects; all unreported DE and aggregation choices remain explicit uncertainty.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3]` — **confidence=uncertain** — Pearson agreement of perturbation effects is explicit, while the precise effect, correlation, and reduction axes are not reported.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5]` — **confidence=uncertain** — Maximum mean discrepancy compares generated and observed A549 cell populations; the evaluation kernel, estimator, and aggregation order are not reported.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8]` — **confidence=uncertain** — F1 compares predicted and observed top-k interaction-associated gene sets, but K and the residual-ranking implementation are not reported.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [dbDiffusion.yaml](records/dbDiffusion.yaml)

- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [dcaf.yaml](records/dcaf.yaml)

- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [dibaeiniaVirtualCellsNeed2026.yaml](records/dibaeiniaVirtualCellsNeed2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The downstream HVG universe is given. No separate treatment of the directly perturbed gene at scoring is reported.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The downstream HVG universe is given. No separate treatment of the directly perturbed gene at scoring is reported.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The downstream HVG universe is given. No separate treatment of the directly perturbed gene at scoring is reported.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The downstream HVG universe is given. No separate treatment of the directly perturbed gene at scoring is reported.

### [difrancescoDifferentiableRetrievalAugmentedGeneration2026.yaml](records/difrancescoDifferentiableRetrievalAugmentedGeneration2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [doFormer.yaml](records/doFormer.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[12].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[13].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [doPredictingSinglecellResponses2026.yaml](records/doPredictingSinglecellResponses2026.yaml)

- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [dspin.yaml](records/dspin.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Cosine similarity between generated and measured vectors of cell-subtype proportions; the final reduction over dosage conditions is not specified.

### [dynamo.yaml](records/dynamo.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [eVAE.yaml](records/eVAE.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Computed once per evaluation run on cells pooled across all evaluated perturbations in scripts/eval.py (no per-perturbation reduction); multi-seed table summarization across checkpoints is performed outside eval.py.
- `reporting_pipelines[1]` — **status=unresolved** — Computed once per evaluation run on cells pooled across all evaluated perturbations in scripts/eval.py (no per-perturbation reduction); multi-seed table summarization across checkpoints is performed outside eval.py.
- `reporting_pipelines[2]` — **status=unresolved** — Computed once per evaluation run on cells pooled across all evaluated perturbations in scripts/eval.py (no per-perturbation reduction); multi-seed table summarization across checkpoints is performed outside eval.py.

### [fanZeroShotCrossCellLinePerturbation2026.yaml](records/fanZeroShotCrossCellLinePerturbation2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The sources do not specify a separate rule for scoring the directly perturbed gene.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The sources do not specify a separate rule for scoring the directly perturbed gene.

### [fengKnowledgedrivenFrameworkPredicting2026.yaml](records/fengKnowledgedrivenFrameworkPredicting2026.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — The release defines condition-level Pearson delta, flat-condition omission, within-cell-line means and an equal Tahoe cell-line mean. The publication additionally reports a mean and 95% CI over five independent evaluations, but the released code does not expose the complete cross-run reduction or a uniform path for every dataset context.
- `reporting_pipelines[1]` — **status=unresolved** — Released evaluators disagree; Tahoe averages per-condition top-50 correlations, whereas the multi-cell path flattens condition-by-gene values before one correlation. The five-run mean/95% CI path is also not released.
- `reporting_pipelines[2]` — **status=unresolved** — Released evaluators average per-condition sign-match fractions within each cell line, and Tahoe then equally averages cell lines. The publication's complete five-independent-evaluation mean/95% CI reduction is not released.
- `reporting_pipelines[3]` — **status=unresolved** — Released evaluators average per-condition top-50 sign-match fractions within cell line, but the runtime DEG mask conflicts with the paper definition and the five-run mean/95% CI computation is not released.
- `reporting_pipelines[4]` — **status=unresolved** — The Tahoe evaluator computes uncentered condition-by-HVG MSE within cell line and equally averages cell-line values. Equivalent complete reporting paths for all dataset contexts and the five-run mean/95% CI are not released.
- `reporting_pipelines[5]` — **status=unresolved** — The Tahoe evaluator computes MSE on top-50 response deltas, but complete matching paths are absent from the released multi-cell and combination evaluators; the DEG-selection and five-run reporting conflicts remain unresolved.
- `reporting_pipelines[6]` — **status=unresolved** — The release contains incompatible PDS paths (Euclidean, city-block and a separate cosine helper), with differing centering and normalization. The publication does not identify which path generated each reported panel, so the shared reporting pipeline remains unresolved.

### [flecs.yaml](records/flecs.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — The evaluator uses a Seaborn line plot over ten resampled EMD values for each drug, mode, and trajectory time, and separately computes five random-half lower-bound values. It does not define a scalar reduction across trajectory times or drugs, so the paper-level reporting construction remains source-underdetermined.

### [fuBenchmarkingGeneExpression2026.yaml](records/fuBenchmarkingGeneExpression2026.yaml)

- `protocols[1]` — **confidence=uncertain** — For the plotted column, score Spearman rank correlation across genes on the observed and decoded treatment-minus-control mean log-expression vectors. The Methods instead define the inputs as Scanpy log-fold changes and restrict to genes with defined values on both sides. These transformations can rank genes differently.

### [grape.yaml](records/grape.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[1]` — **status=unresolved** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[3]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[4]` — **status=unresolved** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[5]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[6]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.

### [hasanajMultimodalBenchmarkingFoundation2025.yaml](records/hasanajMultimodalBenchmarkingFoundation2025.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1]` — **confidence=uncertain** — The paper states that this sensitivity analysis was computed but gives neither its DE procedure nor exact gene count; those fields remain unresolved rather than being borrowed from the separate GO-function task.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[2]` — **status=unresolved** — The sensitivity metric is named and its conclusions reported, but the paper does not state whether per-perturbation cosine values are averaged within folds.
- `reporting_pipelines[3]` — **status=unresolved, confidence=uncertain** — Metric identity is resolved as Spearman correlation; only the reduction across test perturbations and folds remains unresolved.

### [hoEMBERContextualizedGene2026.yaml](records/hoEMBERContextualizedGene2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — Response-aware evaluation pairs (pert, gene) are loaded from pre-sampled CSV tables (tasks/pert-response-unseen-pert/<cell_line>.csv) in ember/eval/run_pairs.py and scored in ember/eval/pairs.py; the script that samples positive and negative readout gene pairs from DESeq2 results is not included in the pinned repository.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — Response-aware evaluation pairs (pert, gene) are loaded from pre-sampled CSV tables (tasks/pert-response-unseen-pert/<cell_line>.csv) in ember/eval/run_pairs.py and scored in ember/eval/pairs.py; the script that samples positive and negative readout gene pairs from DESeq2 results is not included in the pinned repository.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — Response-aware evaluation pairs (pert, gene) are loaded from pre-sampled CSV tables (tasks/pert-response-unseen-pert/<cell_line>.csv) in ember/eval/run_pairs.py and scored in ember/eval/pairs.py; the script that samples positive and negative readout gene pairs from DESeq2 results is not included in the pinned repository.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — Response-aware evaluation pairs (pert, gene) are loaded from pre-sampled CSV tables (tasks/pert-response-unseen-pert/<cell_line>.csv) in ember/eval/run_pairs.py and scored in ember/eval/pairs.py; the script that samples positive and negative readout gene pairs from DESeq2 results is not included in the pinned repository.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [houAccessibleReproducibleDeployment2026.yaml](records/houAccessibleReproducibleDeployment2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The sources do not specify a separate rule for scoring the directly perturbed gene.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — Figure 5e reports retrieval results; the main-text methods do not establish the exact study-level AUROC reducer.

### [huangAmbiModBenchBenchmarkingGene2026.yaml](records/huangAmbiModBenchBenchmarkingGene2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.

### [hyperMap.yaml](records/hyperMap.yaml)

- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [inecikMultiCPAMultimodalCompositional2022.yaml](records/inecikMultiCPAMultimodalCompositional2022.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — Target-specific handling in the evaluated feature panel is unresolved.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — Target-specific handling in the evaluated feature panel is unresolved.

### [kalyginaWhereSimpleBaselines.yaml](records/kalyginaWhereSimpleBaselines.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6]` — **confidence=uncertain** — The headline panel and raw tables report a lower-is-better cosine rank, but the submission's metric appendix defines cosine-distance PDS rather than cosine rank. Candidate direction, rank normalization, tie handling, and per-row reduction therefore remain unresolved. Headline reporting is nevertheless explicit: median over the fixed reliability-filtered conditions pooled across datasets within scenario.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[3]` — **confidence=uncertain** — The median headline reduction is explicit. Appendix B.6.4 returns NaN below five signed genes, whereas Table 1 assigns zero when no reproducible DEGs exist; handling of one-to-four-DEG rows is not stated.
- `reporting_pipelines[4]` — **confidence=uncertain** — The median headline reduction is explicit, but the submission does not state whether GSEA rows returning NaN for DEG sets smaller than five are omitted or otherwise handled.
- `reporting_pipelines[5]` — **confidence=uncertain** — The median headline reduction is explicit, but the submission does not state whether GSEA rows returning NaN for DEG sets smaller than five are omitted or otherwise handled.
- `reporting_pipelines[6]` — **confidence=uncertain** — The Table 1 median reduction is explicit; the underlying cosine-rank construction remains not publicly documented.

### [langPert.yaml](records/langPert.yaml)

- `reporting_pipelines[0]` — **status=not_publicly_documented** — The current official evaluator defines a gene mean within each perturbation and an equal perturbation mean within each invocation. The paper says the reported result covers the union of all five held-out folds, but the released code does not show whether fold outputs are pooled or fold means receive equal weight. The final cross-fold reduction is not publicly documented. MAE and L1 are ranking-equivalent here because top-20 fixes the gene count.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — The current official evaluator defines a gene mean within each perturbation and an equal perturbation mean within each invocation. Subtracting the same control reference from prediction and observation does not change squared error. The final reduction across the five independently executed folds is not publicly documented.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — The current official evaluator defines Pearson per perturbation and an equal perturbation mean within each invocation. The final reduction across the five independently executed folds is not publicly documented.

### [liControlAnchoredResidualFlow2026.yaml](records/liControlAnchoredResidualFlow2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [liMVCBenchMultimodalBenchmark2026.yaml](records/liMVCBenchMultimodalBenchmark2026.yaml)

- `protocols[4]` — **confidence=uncertain** — The paper defines theta>0 but does not state its numerical value in the manuscript; the protocol remains usable for family-level analysis but not exact threshold reproduction.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [liMechanismannotatedBenchmarkReveals2026.yaml](records/liMechanismannotatedBenchmarkReveals2026.yaml)

- `protocols[7]` — **confidence=uncertain** — Paper/code discrepancy: manuscript Eq. (S4)-(S10) exclude units whose predicted 95% bootstrap CI crosses zero (C_i) and weight valid cases by |C_i|, whereas pinned pcs_calculator.py and pcs_hierarchical.py map zero-crossing CIs to predicted NS, score all evaluable units against curated UP/DOWN/NS relations (causing zero-crossing UP/DOWN units to fail strict case pass), and weight cases by n_evaluable.
- `protocols[9]` — **confidence=uncertain** — Paper/code discrepancy: manuscript Eq. (S20)-(S23) define within-test-case Spearman correlation across curated gene sets G_i reduced by median across test cases and datasets, whereas pinned gcs_calculator.py pools all valid UP units and all valid DOWN units across test cases within each benchmark (m_min=5) after sign normalization (s_u * delta_u), computes pooled Spearman correlations dGCS_UP and dGCS_DOWN, and takes their median per benchmark.

### [lingshuCell.yaml](records/lingshuCell.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4]` — **confidence=uncertain** — The prose calls this a per-perturbation Spearman correlation of predicted and observed log-fold changes over observed FDR<0.05 genes, but the printed equation uses the previously defined absolute-delta vectors. The signed-versus-absolute construction is therefore unresolved.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[2]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [lpm.yaml](records/lpm.yaml)

- `protocols[4]` — **confidence=uncertain** — Pearson correlation of predicted and measured changes in log-normalized expression. The released scores do not establish whether entries were pooled before correlation or correlations were first computed per condition.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The published panel and score workbook do not specify whether the perturbed gene was removed before scoring.
- `protocols[5]` — **confidence=uncertain** — Pearson correlation of predicted and measured changes in log-normalized expression. The released scores do not establish whether entries were pooled before correlation or correlations were first computed per condition.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The published panel and score workbook do not specify whether the perturbed gene was removed before scoring.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — One value is available per model, dataset and seed. The reduction from held-out perturbation responses to each value, including the ordering of correlation and aggregation, could not be verified.

### [luoDirectionConstrained2025.yaml](records/luoDirectionConstrained2025.yaml)

- `reporting_pipelines[2]` — **status=unresolved** — For each held-out response, count the selected genes whose predicted mean expression lies within five percent of the observed mean and divide by twenty. The paper does not publish the implementation or exact across-condition reducer for this diagnostic.

### [maPredictingContextAwareTranscriptional2026.yaml](records/maPredictingContextAwareTranscriptional2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The reported gene panel does not establish special handling of a perturbation target.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The reported gene panel does not establish special handling of a perturbation target.

### [martellMechPertMechanisticConsensus2026.yaml](records/martellMechPertMechanisticConsensus2026.yaml)

- `protocols[0]` — **confidence=uncertain** — Per held-out query, compare the predicted RNA-response vector with its measured counterpart by C20 Pearson. The publication leaves control subtraction, feature ranking and target handling unspecified.
- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The paper reports C20 without the target-gene handling rule.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — Table 1 reports a pooled mean and SEM for each training budget. Appendix B.4 reports per-line means and SEM. At N=50 the four published confidence-weighted means average to 0.5396, whereas Table 1 gives 0.583. The weighting and SEM units cannot be recovered.

### [martensEnhancingGenerativePerturbation2024a.yaml](records/martensEnhancingGenerativePerturbation2024a.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[0]` — **status=not_publicly_documented** — The paper reports one value with uncertainty but does not state the exact perturbation- and fold-level reduction; retain the atomic protocol but exclude it from aggregation-scheme comparisons.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — The paper does not state the exact DE test/ranking statistic or the score reduction.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — The paper reports one value with uncertainty but does not state the exact perturbation- and fold-level reduction.
- `reporting_pipelines[3]` — **status=not_publicly_documented** — The paper does not state the exact DE test/ranking statistic or the score reduction.

### [mejjadScDisentangleSequentialDisentanglement2026.yaml](records/mejjadScDisentangleSequentialDisentanglement2026.yaml)

- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6]` — **confidence=uncertain** — The supplementary Wasserstein-accuracy diagnostic is explicitly gene-wise marginal, making marginal-distribution the strongest available interpretation for the ordinary Wasserstein score. No public code is accessible and the paper still does not publish the order, ground cost, estimator, or ordinary score's exact across-gene reducer, so those implementation details remain unresolved.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[11]` — **confidence=uncertain** — Official source tables establish a binary 0/100 score per perturbation rather than a continuous normalized rank. The pattern is consistent with top-1 retrieval of the matching prediction using an observed response as query and MAE as distance. Query direction, candidate pool, centering, strictness, and tie handling remain inferred because the linked scDisentangle repository is private/unavailable and no archive was found.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — The supplementary Wasserstein-accuracy diagnostic is explicitly gene-wise marginal, making marginal-distribution the strongest available interpretation for the ordinary Wasserstein score. No public code is accessible and the paper still does not publish the order, ground cost, estimator, or ordinary score's exact across-gene reducer, so those implementation details remain unresolved.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [miaoCytoWavePerturbationCentricPretraining2026.yaml](records/miaoCytoWavePerturbationCentricPretraining2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [millerDeepLearningPerturbation2026.yaml](records/millerDeepLearningPerturbation2026.yaml)

- `protocols[19].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [morph.yaml](records/morph.yaml)

- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [pengSparseKGFlowVirtualCell2026.yaml](records/pengSparseKGFlowVirtualCell2026.yaml)

- `protocols[1]` — **confidence=uncertain** — Mean squared error across genes of matched-control deltas. Eqs. 1–6 imply the same errors as absolute expression when the same control is subtracted. Tahoe Table 3 gives different values.
- `protocols[2]` — **confidence=uncertain** — Fraction of genes with matching effect signs. Eqs. 16–17 give full-panel and DE-only variants. The unqualified label suggests the full panel, with zero handling unresolved.
- `protocols[12]` — **confidence=uncertain** — Mean squared error across genes of matched-control deltas. Eqs. 1–6 imply the same errors as absolute expression when the same control is subtracted. Tahoe Table 3 gives different values.
- `protocols[13]` — **confidence=uncertain** — Fraction of genes with matching effect signs. Eqs. 16–17 give full-panel and DE-only variants. The unqualified label suggests the full panel, with zero handling unresolved.
- `protocols[14]` — **confidence=uncertain** — Rank genes independently by absolute control-relative effect, intersect the two top sets and divide by K. Table 6 does not give the numerical cutoff.
- `protocols[15]` — **confidence=uncertain** — MSE compares two condition profiles across genes. Subtracting a shared control cancels in the error formulas, but the published absolute and delta rows differ. Table-producing code is unavailable.
- `protocols[16]` — **confidence=uncertain** — MAE compares two condition profiles across genes. Subtracting a shared control cancels in the error formulas, but the published absolute and delta rows differ. Table-producing code is unavailable.
- `protocols[17]` — **confidence=uncertain** — MAE–Δ compares two condition profiles across genes. Subtracting a shared control cancels in the error formulas, but the published absolute and delta rows differ. Table-producing code is unavailable.
- `protocols[20]` — **confidence=uncertain** — PR-AUC across genes within a condition. Observed DE status supplies the labels and absolute predicted delta provides the continuous score. Numerical integration is unspecified.
- `protocols[22]` — **confidence=uncertain** — Figure 2c labels both axes logFC for gemcitabine in three lines at 5 µM. The caption describes mean expression. The figure-specific transformation and selected genes are unresolved.
- `protocols[23]` — **confidence=uncertain** — Figure 2d compares predicted and measured changes on significant-response genes in SW480 after gemcitabine at 5 µM. Exact plotted indices are unavailable.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — The tables give one value per method per primary split. Table S2 pairs line summaries for four scores. The reductions over doses, drugs and lines are unspecified.
- `reporting_pipelines[2]` — **confidence=uncertain** — The upstream reduction within each line is unspecified. Applies to Test-NewCell only.
- `reporting_pipelines[3]` — **confidence=uncertain** — Figure S3 adds a t-based 95% interval. The within-seed reduction to each split score is unspecified.
- `reporting_pipelines[6]` — **status=unresolved, confidence=uncertain** — Figure 2a displays normalized scores for each method and split. Exact transformations for the individual axes are unspecified.

### [pengUnbalancedPerturbationDynamics2026.yaml](records/pengUnbalancedPerturbationDynamics2026.yaml)

- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [pertMind.yaml](records/pertMind.yaml)

- `reporting_pipelines[0]` — **status=not_publicly_documented** — Accuracy for detecting changed versus strong-no-effect target-gene labels over eligible held-out-cell-line triplets. The paper reports standard deviation over five runs, but neither the paper nor the released project/inference repository exposes the exact reduction order over examples, held-out cell lines, and runs.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — Unweighted mean of class-wise F1 for differential-expression detection.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — Accuracy for Up-versus-Down direction among experimentally changed target genes.
- `reporting_pipelines[3]` — **status=not_publicly_documented** — Unweighted mean of Up and Down class-wise F1 among experimentally changed target genes.

### [pertTF.yaml](records/pertTF.yaml)

- `protocols[0]` — **confidence=uncertain** — CellEval-derived observed-versus-predicted DEG overlap for each perturbation-by-cell-type condition. The paper does not expose the exact CellEval version, DE implementation, N rule, or final reduction across conditions.
- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1]` — **confidence=uncertain** — CellEval-derived agreement of observed and predicted differential-expression direction; exact significance-set construction and final reduction are not publicly specified.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2]` — **confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3]` — **confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — CellEval-derived observed-versus-predicted DEG overlap for each perturbation-by-cell-type condition. The paper does not expose the exact CellEval version, DE implementation, N rule, or final reduction across conditions.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — CellEval-derived agreement of observed and predicted differential-expression direction; exact significance-set construction and final reduction are not publicly specified.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `reporting_pipelines[3]` — **status=unresolved, confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `reporting_pipelines[4]` — **status=unresolved** — Pearson across genes between predicted and observed control-relative pseudobulk effects for each perturbation-by-cell-type condition; final condition reduction is not stated.
- `reporting_pipelines[5]` — **status=unresolved** — Mean absolute error between predicted and observed pseudobulk expression for each condition; final condition reduction is not stated.
- `reporting_pipelines[6]` — **status=unresolved** — Mean absolute error between predicted and observed control-relative pseudobulk effects.
- `reporting_pipelines[7]` — **status=unresolved** — Direct comparison of predicted and observed perturbed population embeddings; final aggregation across cell types and genotypes is not stated.

### [perturbDiff.yaml](records/perturbDiff.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [perturbGen.yaml](records/perturbGen.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [perturbNet.yaml](records/perturbNet.yaml)

- `reporting_pipelines[0].steps[0]` — **confidence=uncertain** — The paper reports a mean across test perturbation scores from five splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[1].steps[0]` — **confidence=uncertain** — The paper reports a median across test perturbation scores from five splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[2].steps[0]` — **confidence=uncertain** — The paper reports a mean across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[3].steps[0]` — **confidence=uncertain** — The paper reports a median across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[4].steps[0]` — **confidence=uncertain** — The paper reports a mean across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[5].steps[0]` — **confidence=uncertain** — The paper reports a median across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.

### [perturbODE.yaml](records/perturbODE.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [perturbVAE.yaml](records/perturbVAE.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [prePR-CT.yaml](records/prePR-CT.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Coefficient of determination across genes between predicted and observed post-perturbation mean-expression vectors. Figures variously show bootstrap means or distributions across held-out cell-type/compound cases, so no single post-metric reduction is asserted across all contexts.
- `reporting_pipelines[1]` — **status=unresolved** — Coefficient of determination between predicted and observed mean-expression vectors on the observed-data top-100 DEG panel.
- `reporting_pipelines[2]` — **status=unresolved** — Coefficient of determination across genes between predicted and observed per-gene standard-deviation vectors.
- `reporting_pipelines[3]` — **status=unresolved** — Coefficient of determination between predicted and observed per-gene standard-deviation vectors on the observed-data top-100 DEG panel.

### [qiMechanismsMatterTransportability2026.yaml](records/qiMechanismsMatterTransportability2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.

### [ruanTranscriptomeChromatinInformedPrediction2026.yaml](records/ruanTranscriptomeChromatinInformedPrediction2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The sources do not specify a separate rule for scoring the directly perturbed gene.

### [sadriaScVAEDerIntegratingDeep2025.yaml](records/sadriaScVAEDerIntegratingDeep2025.yaml)

- `protocols[0]` — **confidence=uncertain** — The reported correlation compares condition means across genes. Its mathematical definition is unresolved: the figures do not identify Pearson, squared Pearson or predictive R².

### [saltPeper.yaml](records/saltPeper.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [scBIG.yaml](records/scBIG.yaml)

- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [scDCA.yaml](records/scDCA.yaml)

- `protocols[0]` — **confidence=uncertain** — The source defines DEGs relative to the cell-line-matched initial control profile. It does not document the DEG test or whether each run pools task conditions into one R-squared value versus reducing separate condition-level values.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — The paper establishes five random data splits/runs and reports their mean plus standard error, but it does not identify the preceding within-run construction; conditions may be pooled into one R-squared value or scored separately and then reduced. The known seed aggregation therefore cannot be encoded as a complete ordered ReportingPipeline.

### [scDFM.yaml](records/scDFM.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[12].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[13].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [scLDM.yaml](records/scLDM.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[1]` — **confidence=uncertain** — Squared Gaussian-kernel discrepancy. Diagonal handling differs between the paper and the released helper.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[7]` — **confidence=uncertain** — Squared Gaussian-kernel discrepancy. Diagonal handling differs between the paper and the released helper.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[12]` — **confidence=uncertain** — Overlap of DE sets. Figure 16 does not identify the overlap key, cutoff, list size or denominator.
- `protocols[12].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[13].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[14].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[15]` — **confidence=uncertain** — Normalized rank of the matched measured response among candidates for a predicted response under L1 distance. The May 2026 upstream implementation uses signed effects; release 0.5.42 takes absolute effects. Figure 16 does not identify its revision.
- `protocols[15].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.

### [scLambda.yaml](records/scLambda.yaml)

- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The paper states that top-20 DE genes per perturbation are selected using Scanpy's t-test pipeline, but the released repository (commit a5be849797eb26e098c7002b819a5261f51dbead) only implements full-panel PCC and nonzero-variance W2 in demos/Norman_tutorial.ipynb and demos/multi_cell_line_for_jurkat_eval.ipynb.
- `protocols[3]` — **confidence=uncertain** — The paper reports a top-20-DE W2 variant using Scanpy's t-test pipeline per perturbation, but the released repository (inspected at commit a5be849797eb26e098c7002b819a5261f51dbead) only implements W2 on the measured nonzero-variance gene panel in demos/multi_cell_line_for_jurkat_eval.ipynb and omits top-20 DEG selection and evaluation code.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The paper states that top-20 DE genes per perturbation are selected using Scanpy's t-test pipeline, but the released repository (commit a5be849797eb26e098c7002b819a5261f51dbead) only implements full-panel PCC and nonzero-variance W2 in demos/Norman_tutorial.ipynb and demos/multi_cell_line_for_jurkat_eval.ipynb.
- `reporting_pipelines[3]` — **confidence=uncertain** — Equal-weight mean across test perturbations and ten random splits as stated in prose; the released repository omits the top-20-DE W2 evaluation script.
- `reporting_pipelines[3].steps[0]` — **confidence=uncertain** — The paper reports average W2 on the top 20 DE genes across test perturbations, while released notebooks only execute W2 perturbation averaging on the nonzero-variance gene panel.

### [scPerb.yaml](records/scPerb.yaml)

- `protocols[3]` — **confidence=uncertain** — Three-way code conflict on top-100 DEG selection for variance R2: utils/utils.py passes the full unsliced Wilcoxon-ranked gene list to reg_plot(..., type="variance"), jupyters/scatter_violin.ipynb slices diff_genes[:100] from a 3-group (control/pred/stimulated) Wilcoxon call with the variance plot commented out, and utils/draw_csv.py uses 50 stimulated + 50 control Wilcoxon genes only for resampled mean-expression R2.
- `reporting_pipelines[3]` — **confidence=uncertain** — Equal-weight mean across held-out cell types; remains uncertain because the underlying top-100 DEG panel for variance R2 conflicts across utils/utils.py, jupyters/scatter_violin.ipynb, and utils/draw_csv.py.

### [sccausalvi.yaml](records/sccausalvi.yaml)

- `protocols[1]` — **confidence=uncertain** — MMD between predicted and observed cell populations in their joint 50-PC space; kernel and final cell-type reduction are not specified in the canonical artifact.
- `reporting_pipelines[0]` — **status=unresolved** — Pearson correlation across genes between mean predicted and observed stimulated-cell expression for each held-out cell type; the final reduction over cell types is not documented explicitly.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — MMD between predicted and observed cell populations in their joint 50-PC space; kernel and final cell-type reduction are not specified in the canonical artifact.

### [screen.yaml](records/screen.yaml)

- `protocols[0]` — **confidence=uncertain** — The primary article does not expose the supplement's kernel, estimator, or reduction across held-out cell types.
- `protocols[1]` — **confidence=uncertain** — The primary article does not expose the supplement's kernel, estimator, DE test for this feature restriction, or reduction across held-out cell types.
- `protocols[2]` — **confidence=uncertain** — The primary article does not expose the supplement's Wasserstein order, ground cost, estimator, or reduction across held-out cell types.
- `protocols[3]` — **confidence=uncertain** — The primary article does not expose the supplement's Wasserstein order, ground cost, estimator, DE test for this feature restriction, or reduction across held-out cell types.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — The primary article does not expose the supplement's kernel, estimator, or reduction across held-out cell types.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — The primary article does not expose the supplement's kernel, estimator, DE test for this feature restriction, or reduction across held-out cell types.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — The primary article does not expose the supplement's Wasserstein order, ground cost, estimator, or reduction across held-out cell types.
- `reporting_pipelines[3]` — **status=unresolved, confidence=uncertain** — The primary article does not expose the supplement's Wasserstein order, ground cost, estimator, DE test for this feature restriction, or reduction across held-out cell types.
- `reporting_pipelines[4]` — **status=unresolved** — The main article does not state how condition-level intersection counts are reduced for Figure 1.
- `reporting_pipelines[5]` — **status=unresolved** — The main article does not state how condition-level intersection counts are reduced for Supplementary Figure S1.
- `reporting_pipelines[6]` — **status=unresolved** — The main article does not state how condition-level intersection counts are reduced for Figure 1.

### [sharmaHowFarCan2026.yaml](records/sharmaHowFarCan2026.yaml)

- `protocols[3]` — **confidence=uncertain** — GenePert unseen-condition agreement after removing the mean perturbation effect. Figure S3a specifies correlation but gives no formula.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `protocols[4]` — **confidence=uncertain** — State unseen-condition agreement after removing the mean perturbation effect. Figure S3a specifies correlation but gives no formula.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The source does not establish target-specific handling in the final evaluation panel.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — One value is plotted per model and seen/unseen stratum. The order and weighting across target knockdowns and lines are not documented.

### [squidiff.yaml](records/squidiff.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — While squidiff_on_genepertb.ipynb (lines 82-131, 924-1241) scores all 203 genes of datasets/gears_test_data.h5ad without per-perturbation target masking at metric time, prep_pertb_data.ipynb (lines 132-146) produces a 1,000-HVG-plus-7-curated-gene dataset and the script that constructs the 203-gene evaluation subset is omitted from the repository.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — While squidiff_on_genepertb.ipynb (lines 82-131, 924-1241) scores all 203 genes of datasets/gears_test_data.h5ad without per-perturbation target masking at metric time, prep_pertb_data.ipynb (lines 132-146) produces a 1,000-HVG-plus-7-curated-gene dataset and the script that constructs the 203-gene evaluation subset is omitted from the repository.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — While squidiff_on_genepertb.ipynb (lines 82-131, 924-1241) scores all 203 genes of datasets/gears_test_data.h5ad without per-perturbation target masking at metric time, prep_pertb_data.ipynb (lines 132-146) produces a 1,000-HVG-plus-7-curated-gene dataset and the script that constructs the 203-gene evaluation subset is omitted from the repository.
- `reporting_pipelines[5]` — **status=not_publicly_documented** — Pearson correlation between predicted and observed mean-expression profiles. The exact retained HVG-plus-marker panel and reduction across drug-by-cell-type conditions are not stated in the paper and are not exposed by the released figure notebook.

### [stack.yaml](records/stack.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Pearson correlation across genes between predicted and measured absolute pseudobulk expression changes relative to their respective synthetic/control references. The exact final reduction across cell types, perturbations, and prompt/query draws is not fully specified.
- `reporting_pipelines[1]` — **status=unresolved** — Per-condition Spearman correlation across observed significant genes between predicted and measured log-fold changes; the exact final reduction is not fully specified.
- `reporting_pipelines[2]` — **status=unresolved** — sklearn average_precision_score using observed DE status as the binary label and predicted -log10 p-values as scores within the 2,000-HVG universe; the exact final reduction is not fully specified.
- `reporting_pipelines[3]` — **status=unresolved** — Intersection of the observed and predicted top-N DEG rankings divided by N, where N is the number of observed DEGs; the exact final reduction is not fully specified.
- `reporting_pipelines[4]` — **status=unresolved** — Intersection over union of separately called predicted and observed DEG sets; the exact final reduction is not fully specified.
- `reporting_pipelines[5]` — **status=unresolved** — Intersection of observed and predicted top-N DEG rankings divided by N, where N is the number of predicted DEGs; used instead of cross-perturbation DEG-count Spearman in the seven-condition cross-study setting.

### [stateXDiff.yaml](records/stateXDiff.yaml)

- `protocols[6]` — **confidence=uncertain** — The supplement writes asymmetric D_KL(P||Q), while the stated scPerturBench protocol uses gene-wise symmetric Gaussian KL. No StateXDiff evaluation code or pinned inherited evaluator establishes the executed estimator, direction, or final reduction.
- `protocols[7]` — **confidence=uncertain** — KL divergence on the truth-ranked top-5,000 panel. The supplement writes asymmetric D_KL(P||Q), but the stated scPerturBench protocol uses gene-wise symmetric Gaussian KL; the executed estimator, direction, and final reduction are not publicly established.
- `protocols[8]` — **confidence=uncertain** — The supplement defines 1-Wasserstein distance between observed and predicted populations, but no released evaluator establishes whether the execution used exact OT, entropic Sinkhorn as in scPerturBench, another approximation, or a particular subsampling scheme. Exact final reduction is also unresolved.
- `reporting_pipelines[0]` — **status=not_publicly_documented** — MSE between observed and predicted group-average expression vectors. Tables report means and deviations, but the public manuscript does not specify the exact reduction order across test conditions, repetitions, and split strata.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — MSE between observed and predicted group-average expression vectors on the truth-ranked top-5,000 panel; this equals all retained genes for datasets preprocessed to 5,000 HVGs. Exact final reduction remains unresolved.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — Pearson correlation between observed and predicted group-average expression changes relative to matched controls. Exact final reduction remains unresolved.
- `reporting_pipelines[3]` — **status=not_publicly_documented** — Control-centered Pearson correlation on the truth-ranked top-5,000 panel; this equals all retained genes for datasets preprocessed to 5,000 HVGs. Exact final reduction remains unresolved.
- `reporting_pipelines[4]` — **status=not_publicly_documented** — Empirical Energy distance between observed and predicted single-cell populations using the paper's between-population minus within-population construction. Exact norm implementation and final reduction are not released.
- `reporting_pipelines[5]` — **status=not_publicly_documented** — Empirical Energy distance on the truth-ranked top-5,000 panel; this equals all retained genes for datasets preprocessed to 5,000 HVGs. Exact norm implementation and final reduction are not released.
- `reporting_pipelines[6]` — **status=not_publicly_documented, confidence=uncertain** — The supplement writes asymmetric D_KL(P||Q), while the stated scPerturBench protocol uses gene-wise symmetric Gaussian KL. No StateXDiff evaluation code or pinned inherited evaluator establishes the executed estimator, direction, or final reduction.
- `reporting_pipelines[7]` — **status=not_publicly_documented, confidence=uncertain** — KL divergence on the truth-ranked top-5,000 panel. The supplement writes asymmetric D_KL(P||Q), but the stated scPerturBench protocol uses gene-wise symmetric Gaussian KL; the executed estimator, direction, and final reduction are not publicly established.
- `reporting_pipelines[8]` — **status=not_publicly_documented, confidence=uncertain** — The supplement defines 1-Wasserstein distance between observed and predicted populations, but no released evaluator establishes whether the execution used exact OT, entropic Sinkhorn as in scPerturBench, another approximation, or a particular subsampling scheme. Exact final reduction is also unresolved.
- `reporting_pipelines[9]` — **status=not_publicly_documented** — Fixed top-100 overlap |TopDEGs_predicted intersection TopDEGs_observed| / |TopDEGs_observed| between separately derived observed and predicted differential-expression rankings. Exact predicted-data DE procedure and final reduction are not released.

### [strand.yaml](records/strand.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3]` — **confidence=uncertain** — The printed formula is |topN_true intersection topN_pred|/|topN_pred|. Because both sets have size N, it is algebraically identical to the paper's Overlap@N formula. The value of N is not specified publicly, so feature_k remains unset.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4]` — **confidence=uncertain** — The printed formula is |topN_true intersection topN_pred|/N, algebraically identical to the paper's Precision@N formula because the predicted set also has size N. The source nevertheless reports both columns. N is not specified publicly, so feature_k remains unset.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [sugimotoTranscriptionFactorRegulatory2026.yaml](records/sugimotoTranscriptionFactorRegulatory2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[0]` — **status=unresolved** — Pearson correlation across all genes represented in the evaluated regulatory/embedding model, computed separately for each TF-knockdown experiment; Figure 4 shows the resulting distributions rather than one universal reduced score.
- `reporting_pipelines[1]` — **status=unresolved** — MSE across all modeled genes between predicted and observed knockdown-minus-control vectors, computed per TF-knockdown experiment and transformed with log2 for Figure 4. The monotone display transform is not treated as a separate wide-table metric family.

### [sungScDEBARTPredictingSilico2026.yaml](records/sungScDEBARTPredictingSilico2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — Figure 2 reports mean performance over test perturbations across three seeds with 95% intervals. The nesting or pooling of seed and target observations is not resolved.

### [tajOmniPertDeepLearning2025.yaml](records/tajOmniPertDeepLearning2025.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [tanBioDSNN2025.yaml](records/tanBioDSNN2025.yaml)

- `protocols[1]` — **confidence=uncertain** — Fraction of truth-selected top-20 response-gene predictions lying within 5% of the observed mean expression value; exact zero-denominator handling and final reduction are not documented.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[1]` — **status=not_publicly_documented, confidence=uncertain** — Fraction of truth-selected top-20 response-gene predictions lying within 5% of the observed mean expression value; exact zero-denominator handling and final reduction are not documented.

### [tarikereExploringRepresentationAwareModel2026.yaml](records/tarikereExploringRepresentationAwareModel2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The sources do not specify a separate rule for scoring the directly perturbed gene.

### [velez-arceSignalsCellsMultimodal2024.yaml](records/velez-arceSignalsCellsMultimodal2024.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.

### [vermaSpectralAdaptiveRepositioning2026.yaml](records/vermaSpectralAdaptiveRepositioning2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [wangGraphstructuredJointembeddingPrediction2026.yaml](records/wangGraphstructuredJointembeddingPrediction2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — Target-specific handling in the evaluated feature panel is unresolved.

### [wangPredictingDrugResponses2025.yaml](records/wangPredictingDrugResponses2025.yaml)

- `reporting_pipelines[2]` — **status=unresolved** — Spearman correlation across top-50 observed DE genes between predicted and observed log-fold-change vectors; reported for detailed condition-level analyses rather than the full headline comparison.
- `reporting_pipelines[3]` — **status=unresolved** — Fraction of the selected genes for which predicted and observed mean log-fold changes have the same sign, computed separately per drug-by-cell-type condition.

### [wangRegVeloGeneregulatoryinformedDynamics2026.yaml](records/wangRegVeloGeneregulatoryinformedDynamics2026.yaml)

- `protocols[0]` — **confidence=uncertain** — One overlap fraction per knockout, as plotted in Figure S9C (bottom). The numerator counts overlapping DEGs; whether it requires the same direction and which list size supplies the denominator remain unresolved. The upper panel is a separate enrichment test.
- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — Filtering requires knockout TFs to be present in model fitting. The sources do not establish how those genes enter the final DEG comparison.

### [wangSpeciesformerLearnsConserved2026.yaml](records/wangSpeciesformerLearnsConserved2026.yaml)

- `protocols[0]` — **confidence=uncertain** — Full-gene mean-expression MSE delegated to an unpinned Cell-Eval implementation.
- `protocols[1]` — **confidence=uncertain** — Full-gene mean-expression MAE delegated to unpinned Cell-Eval.
- `protocols[2]` — **confidence=uncertain** — Pearson correlation across genes between predicted and observed perturbation-minus-control mean responses.
- `protocols[3]` — **confidence=uncertain** — Per perturbation, Spearman correlation compares observed and predicted log-fold changes only over genes that are significant in the observed data; predicted significance is not a selection requirement.
- `protocols[4]` — **confidence=uncertain** — DE overlap accuracy at k=50 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[5]` — **confidence=uncertain** — DE overlap accuracy at k=100 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[6]` — **confidence=uncertain** — DE overlap accuracy at k=200 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[7]` — **confidence=uncertain** — DE overlap accuracy at k=500 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[8]` — **confidence=uncertain** — DE overlap at all DE genes uses the observed significant-set size N as the denominator and as the predicted ranked-prefix length; both lists are adjusted-P<0.05 filtered and absolute-LFC ranked.
- `protocols[9]` — **confidence=uncertain** — DE precision at k=50 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[10]` — **confidence=uncertain** — DE precision at k=100 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[11]` — **confidence=uncertain** — DE precision at k=200 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[12]` — **confidence=uncertain** — DE precision at k=500 compares the independently significance-filtered, absolute-LFC-ranked observed and predicted prefixes. The exact SpeciesFormer package revision and behavior when fewer than k genes pass the threshold are not pinned.
- `protocols[13]` — **confidence=uncertain** — DE precision at all DE genes divides recovered observed-significant genes by the number of predicted-significant genes. The exact SpeciesFormer package revision is unpinned, so package-specific scarcity and tie behavior remain unresolved.
- `protocols[14]` — **confidence=uncertain** — Predicted-query normalized inverse rank of the matching observed response under Euclidean distance.
- `protocols[15]` — **confidence=uncertain** — ROC-AUC uses observed adjusted-P<0.05 status as the binary truth label and predicted -log10(adjusted P) as the continuous gene-ranking score. SpeciesFormer does not pin the Cell-Eval revision; for AUPRC, the exact numerical PR-area convention therefore remains source-limited.
- `protocols[16]` — **confidence=uncertain** — PR-AUC/AUPRC uses observed adjusted-P<0.05 status as the binary truth label and predicted -log10(adjusted P) as the continuous gene-ranking score. SpeciesFormer does not pin the Cell-Eval revision; for AUPRC, the exact numerical PR-area convention therefore remains source-limited.
- `reporting_pipelines[0]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[2]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[6]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[7]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[8]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[9]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[10]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[11]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[12]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[13]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[14]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[15]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[16]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [weiBenchmarkingAlgorithmsGeneralizable2025.yaml](records/weiBenchmarkingAlgorithmsGeneralizable2025.yaml)

- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The pinned scPerturBench repository provides observed t-test DEG ranking (myUtil.py) and the precomputed DEG_score column in Results/Genetic_perturbation/genetic_single_performance_top100.csv, but omits the helper script that calls predicted top-100 DEGs and computes Common-DEGs overlap.

### [weiCAPRAPredictsSinglecell2026.yaml](records/weiCAPRAPredictsSinglecell2026.yaml)

- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[12].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[13].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[14].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[15].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[16].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[17].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[18].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[19].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[20].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[21].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[22].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[23].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[24].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [weiHowMuchCan2026.yaml](records/weiHowMuchCan2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [wuPerturbCellRLVerifierGuidedReinforcement2026.yaml](records/wuPerturbCellRLVerifierGuidedReinforcement2026.yaml)

- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The paper defines observed-significant genes; the exact mask in the executed runner is unavailable.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The documented Cell-Eval release can mask a gene when its name equals the condition label. Runtime version, flags and mapped labels are unspecified.

### [wuScLDMConditionalDiffusion2026.yaml](records/wuScLDMConditionalDiffusion2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The scored panel is described, but the full upstream inclusion or removal rule for the perturbed gene is not established.

### [wuSynergyAwareResidualFlow2026.yaml](records/wuSynergyAwareResidualFlow2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The reported gene panel does not establish special handling of a perturbation target.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The reported gene panel does not establish special handling of a perturbation target.

### [x-pert.yaml](records/x-pert.yaml)

- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[0]` — **status=not_publicly_documented** — PCC is computed across genes within each test perturbation. The paper reports a bar mean with replicate variability but does not release the exact score-reduction code, so aggregation is excluded from scheme comparisons.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — PCC is computed across observed significant DEGs within each perturbation; the exact perturbation/replicate reduction is not released.

### [xiongLLMGuidedRetrievalPrediction2026.yaml](records/xiongLLMGuidedRetrievalPrediction2026.yaml)

- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — The manuscript identifies the gene-level metrics and shows summary bars. Only sign accuracy has an explicit final averaging rule; pooling and weighting for the other five summaries could not be verified.

### [yanCellRFTReinforcementFineTuning2026.yaml](records/yanCellRFTReinforcementFineTuning2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3]` — **confidence=uncertain** — Overlap between predicted and observed significant-DE sets; the paper delegates exact thresholds and overlap formula to an unpinned Cell-Eval implementation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4]` — **confidence=uncertain** — Precision of the predicted significant-DE set against the observed significant-DE set; exact calling defaults are inherited from unpinned Cell-Eval.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5]` — **confidence=uncertain** — Agreement of observed and predicted up/down directions over Cell-Eval's eligible DE genes.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6]` — **confidence=uncertain** — Spearman rank agreement of predicted and observed log-fold changes over Cell-Eval's eligible DE genes.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7]` — **confidence=uncertain** — AUROC for distinguishing observed DE from non-DE genes using the predicted response score; exact Cell-Eval score construction is unpinned.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8]` — **confidence=uncertain** — AUPRC for identifying observed DE genes from the predicted response score; exact Cell-Eval score construction is unpinned.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9]` — **confidence=uncertain** — Spearman correlation across perturbations between observed and predicted counts of significant DE genes.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[10].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[11].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[12].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[6]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[7]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[8]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [yanEvaluatingLearnabilitySinglecell2026.yaml](records/yanEvaluatingLearnabilitySinglecell2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The sources do not specify a separate rule for scoring the directly perturbed gene.

### [yangMRFlowMechanismStructuredResidual2026.yaml](records/yangMRFlowMechanismStructuredResidual2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [yuInDyVAEInteractionDependencyaware2027.yaml](records/yuInDyVAEInteractionDependencyaware2027.yaml)

- `protocols[3].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[4].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[5].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[6].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[7].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[8].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.
- `protocols[9].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [zengBaiZeMultiViewDynamic2026.yaml](records/zengBaiZeMultiViewDynamic2026.yaml)

- `protocols[2].comparison_features.target_gene_policy` — **confidence=uncertain** — The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.

### [zhangBuildingVirtualCell2026.yaml](records/zhangBuildingVirtualCell2026.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Wasserstein-1 between weight-normalized predicted and observed empirical cell-state populations. The exact across-time reduction is not stated in the main text.

### [zhangLowrankDecoderBottleneck2026.yaml](records/zhangLowrankDecoderBottleneck2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — The sources do not specify a separate rule for scoring the directly perturbed gene.

### [zhaoMultiPertAdversarialAlignment2026.yaml](records/zhaoMultiPertAdversarialAlignment2026.yaml)

- `protocols[0].comparison_features.target_gene_policy` — **confidence=uncertain** — Target-specific handling in the evaluated feature panel is unresolved.
- `protocols[1].comparison_features.target_gene_policy` — **confidence=uncertain** — Target-specific handling in the evaluated feature panel is unresolved.
