# Canonical uncertainty report

This is the single human-readable uncertainty report for the public
evaluation-protocol database. The structured YAML records remain the
source of truth. Catalog-wide entries are generated from
`database/catalog_uncertainties.yaml`; the record-level appendix is
generated from explicit uncertainty fields in `database/records/*.yaml`.
Resolved history is kept in `database/DATASET_RECONCILIATION_REPORT.md`.

## Active dataset-identity uncertainty

### Driessen 2026 CAR T-cell experiment

The primary manuscript establishes a distinct CAR-variant response experiment, but this pass did not recover sufficient accession-level provenance to register a stable canonical dataset identity.

### TRAILBLAZER multicellular perturbation resource

The manuscript reports a multicellular perturbation evaluation, but the exact originating experiment and accession were not resolved deeply enough for a canonical dataset entry.

### GrnPFN combination-screen panel

GrnPFN evaluates several genetic, drug-combination, and drug-gene screens. Their constituent identities must be reconciled individually before replacing this paper-local provisional collection.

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

Generated from **50 records** containing **269 flagged objects**:

- `confidence=uncertain`: 178
- `status=not_publicly_documented`: 32
- `status=unresolved`: 88

The index intentionally excludes `pipeline_completeness: partial`. Those
labels describe documentation coverage, not a discrete unresolved claim.

### [alphaCell.yaml](records/alphaCell.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — The figure establishes profile-level comparison but the paper passage does not state the exact cell-to-condition aggregation or score reducer.
- `reporting_pipelines[1]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[2]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[3]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[4]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[5]` — **status=unresolved** — Direction classes are up- versus down-regulation; the treatment of unchanged genes and the exact top-DEG construction are not stated in the cited passage.

### [cellflow.yaml](records/cellflow.yaml)

- `reporting_pipelines[4]` — **status=not_publicly_documented** — The required score reduction could not be fully encoded.
- `reporting_pipelines[5]` — **status=not_publicly_documented** — The paper calls this latent-space energy distance. The pinned CellFlow metric implementation uses squared Euclidean pairwise costs and therefore reduces to twice squared distance between condition means. Exact averaging across cell lines, compounds, doses, and model runs is not publicly documented in the inspected figure sources.

### [cfm-gp.yaml](records/cfm-gp.yaml)

- `protocols[2]` — **confidence=uncertain** — Kernel, bandwidth, estimator, subsampling, and context reduction are not specified in the evaluated passages.
- `reporting_pipelines[0]` — **status=unresolved** — The paper reports scores by cell type/sample but does not define the exact cell-to-profile or cross-context reduction.
- `reporting_pipelines[1]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — Kernel, bandwidth, estimator, subsampling, and context reduction are not specified in the evaluated passages.
- `reporting_pipelines[4]` — **status=unresolved** — Exact top-pathway cutoff and reduction across cell types are not stated in the evaluated passage.

### [cisTransCell.yaml](records/cisTransCell.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — CisTransCell explicitly inherits the score definition, but its paper does not release the perturbation-level reducer; the row therefore does not borrow PRESCRIBE's code-backed aggregation as if it were executed unchanged.
- `reporting_pipelines[1]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[2]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[3]` — **status=unresolved** — The required score reduction could not be fully encoded.

### [clmX.yaml](records/clmX.yaml)

- `protocols[7]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[8]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[9]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[10]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.
- `protocols[11]` — **confidence=uncertain** — Figure 6 shows one rank statistic per perturbation for the observed top-k genes in the predicted ordering, but the article and pinned repository do not expose whether that statistic is the mean, median, or another reduction of the k individual ranks.

### [condOT.yaml](records/condOT.yaml)

- `reporting_pipelines[0]` — **status=not_publicly_documented** — Mean across six RBF-kernel MMD estimates with gamma values 2, 1, 0.5, 0.1, 0.01, and 0.005. The public helper includes kernel diagonals; the paper instead calls the estimate unbiased. The final condition/split and replicate reduction is not publicly documented.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — Paper formula uses squared-Euclidean ground cost and epsilon=0.1. The released helper calls GeomLoss SamplesLoss(loss='sinkhorn', p=2, blur=0.1), whose default debiasing is not reconciled with the paper formula. The final condition/split and replicate reduction is not publicly documented.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — Euclidean distance between observed and predicted control-centered condition means. Because the identical control mean cancels, this equals Euclidean distance between the two uncentered condition means. The final dose and replicate reduction is not publicly documented.

### [davidReliFlowReliabilityCalibratedResidual2026.yaml](records/davidReliFlowReliabilityCalibratedResidual2026.yaml)

- `protocols[0]` — **confidence=uncertain** — Elementwise expression reconstruction error is reported without the cell-pairing rule required by MAE on two unpaired single-cell populations.
- `protocols[1]` — **confidence=uncertain** — Elementwise expression reconstruction error is reported without the cell-pairing rule required by MSE on two unpaired single-cell populations.
- `protocols[2]` — **confidence=uncertain** — Spearman gene-rank agreement is reported for differential-expression effects; all unreported DE and aggregation choices remain explicit uncertainty.
- `protocols[3]` — **confidence=uncertain** — Pearson agreement of perturbation effects is explicit, while the precise effect, correlation, and reduction axes are not reported.
- `protocols[5]` — **confidence=uncertain** — Maximum mean discrepancy compares generated and observed A549 cell populations; the evaluation kernel, estimator, and aggregation order are not reported.
- `protocols[8]` — **confidence=uncertain** — F1 compares predicted and observed top-k interaction-associated gene sets, but K and the residual-ranking implementation are not reported.

### [dcm.yaml](records/dcm.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — The paper gives the unbiased empirical MMD equation and RBF kernel but does not state the bandwidth or final reduction over perturbations and seeds.
- `reporting_pipelines[1]` — **status=unresolved** — Despite the reported W2 name, the evaluation section specifies the closed-form Gaussian mean/covariance approximation, which is the Frechet distance rather than empirical optimal transport.

### [depatures.yaml](records/depatures.yaml)

- `protocols[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[2]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[7]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[8]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [doloris.yaml](records/doloris.yaml)

- `protocols[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[2]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[7]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[8]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [dspin.yaml](records/dspin.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Cosine similarity between generated and measured vectors of cell-subtype proportions; the final reduction over dosage conditions is not specified.

### [eVAE.yaml](records/eVAE.yaml)

- `protocols[8]` — **confidence=uncertain** — The paper identifies top-DE-gene recovery ranked by log2 fold change but does not supply the exact N choice, overlap denominator, or aggregation in the canonical artifact.
- `reporting_pipelines[0]` — **status=unresolved** — Squared empirical RBF MMD per perturbation. The paper does not specify the estimator's diagonal treatment or the final perturbation reduction.
- `reporting_pipelines[1]` — **status=unresolved** — Exact discrete 2-Wasserstein distance with squared-Euclidean ground cost and at most 5,000 sampled cells per population; the final perturbation reduction is not documented.
- `reporting_pipelines[2]` — **status=unresolved** — Gaussian Fréchet distance with 1e-6 identity regularization added to each PCA covariance; the final perturbation reduction is not documented.
- `reporting_pipelines[6]` — **status=unresolved** — For each predicted delta, rank the matching observed cytokine delta among all observed perturbations by L1 distance and return 1-r/P; no feature is removed. The paper does not explicitly state the final mean over perturbations.
- `reporting_pipelines[7]` — **status=unresolved** — For each predicted delta, rank the matching observed CRISPR delta among all observed perturbations by L1 distance after excluding the query target gene, then return 1-r/P. The paper does not explicitly state the final mean.
- `reporting_pipelines[8]` — **status=unresolved, confidence=uncertain** — The paper identifies top-DE-gene recovery ranked by log2 fold change but does not supply the exact N choice, overlap denominator, or aggregation in the canonical artifact.
- `reporting_pipelines[9]` — **status=unresolved** — Pearson correlation across the full predicted and observed per-gene control-delta vectors. The canonical artifact does not state the final perturbation reduction.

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

### [grape.yaml](records/grape.yaml)

- `protocols[2]` — **confidence=uncertain** — Direction agreement restricted to the paper-reported DE20 panel. The source does not define that panel or the exact score reduction; the structured observed-side top-k interpretation is retained with uncertain confidence rather than promoted to source verification.
- `protocols[3]` — **confidence=uncertain** — Direction agreement restricted to the paper-reported DE40 panel. The source does not define that panel or the exact score reduction; the structured observed-side top-k interpretation is retained with uncertain confidence rather than promoted to source verification.
- `protocols[5]` — **confidence=uncertain** — Delta Pearson correlation restricted to the paper-reported DE20 panel. The source does not define that panel or the exact score reduction; the structured observed-side top-k interpretation is retained with uncertain confidence rather than promoted to source verification.
- `protocols[6]` — **confidence=uncertain** — Delta Pearson correlation restricted to the paper-reported DE40 panel. The source does not define that panel or the exact score reduction; the structured observed-side top-k interpretation is retained with uncertain confidence rather than promoted to source verification.
- `reporting_pipelines[0]` — **status=unresolved** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[1]` — **status=unresolved** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[3]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[4]` — **status=unresolved** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[5]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.
- `reporting_pipelines[6]` — **status=unresolved, confidence=uncertain** — Table 1 reports mean plus/minus a dispersion and Figure 4 shows sample-level DAC/PCC distributions, but the number of random 70/30 splits, within-sample and across-sample reduction, repeat weighting, dispersion identity, and missing/degenerate-case handling are not stated. No aggregation step is guessed.

### [hasanajMultimodalBenchmarkingFoundation2025.yaml](records/hasanajMultimodalBenchmarkingFoundation2025.yaml)

- `protocols[1]` — **confidence=uncertain** — The paper states that this sensitivity analysis was computed but gives neither its DE procedure nor exact gene count; those fields remain unresolved rather than being borrowed from the separate GO-function task.
- `reporting_pipelines[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[2]` — **status=unresolved** — The sensitivity metric is named and its conclusions reported, but the paper does not state whether per-perturbation cosine values are averaged within folds.
- `reporting_pipelines[3]` — **status=unresolved, confidence=uncertain** — Metric identity is resolved as Spearman correlation; only the reduction across test perturbations and folds remains unresolved.

### [kalyginaWhereSimpleBaselines.yaml](records/kalyginaWhereSimpleBaselines.yaml)

- `protocols[6]` — **confidence=uncertain** — The headline panel and raw tables report a lower-is-better cosine rank, but the submission's metric appendix defines cosine-distance PDS rather than cosine rank. Candidate direction, rank normalization, tie handling, and per-row reduction therefore remain unresolved. Headline reporting is nevertheless explicit: median over the fixed reliability-filtered conditions pooled across datasets within scenario.
- `reporting_pipelines[3]` — **confidence=uncertain** — The median headline reduction is explicit. Appendix B.6.4 returns NaN below five signed genes, whereas Table 1 assigns zero when no reproducible DEGs exist; handling of one-to-four-DEG rows is not stated.
- `reporting_pipelines[4]` — **confidence=uncertain** — The median headline reduction is explicit, but the submission does not state whether GSEA rows returning NaN for DEG sets smaller than five are omitted or otherwise handled.
- `reporting_pipelines[5]` — **confidence=uncertain** — The median headline reduction is explicit, but the submission does not state whether GSEA rows returning NaN for DEG sets smaller than five are omitted or otherwise handled.
- `reporting_pipelines[6]` — **confidence=uncertain** — The Table 1 median reduction is explicit; the underlying cosine-rank construction remains not publicly documented.

### [langPert.yaml](records/langPert.yaml)

- `reporting_pipelines[0]` — **status=not_publicly_documented** — The current official evaluator defines a gene mean within each perturbation and an equal perturbation mean within each invocation. The paper says the reported result covers the union of all five held-out folds, but the released code does not show whether fold outputs are pooled or fold means receive equal weight. The final cross-fold reduction is not publicly documented. MAE and L1 are ranking-equivalent here because top-20 fixes the gene count.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — The current official evaluator defines a gene mean within each perturbation and an equal perturbation mean within each invocation. Subtracting the same control reference from prediction and observation does not change squared error. The final reduction across the five independently executed folds is not publicly documented.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — The current official evaluator defines Pearson per perturbation and an equal perturbation mean within each invocation. The final reduction across the five independently executed folds is not publicly documented.

### [liMVCBenchMultimodalBenchmark2026.yaml](records/liMVCBenchMultimodalBenchmark2026.yaml)

- `protocols[4]` — **confidence=uncertain** — The paper defines theta>0 but does not state its numerical value in the manuscript; the protocol remains usable for family-level analysis but not exact threshold reproduction.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [liMechanismannotatedBenchmarkReveals2026.yaml](records/liMechanismannotatedBenchmarkReveals2026.yaml)

- `protocols[7]` — **confidence=uncertain** — Paper/code discrepancy: manuscript equations exclude predicted intervals crossing zero, while released code scores them as NS and uses curated UP/DOWN/NS relations as ground truth.
- `protocols[8]` — **confidence=uncertain** — Exact ESR formula and reductions; unresolved only because PCS-derived eligibility differs between manuscript and code.
- `protocols[9]` — **confidence=uncertain** — The reported manuscript metric is case-level Spearman on curated Hedges-g vectors; released code instead pools UP and DOWN units separately within each benchmark before correlation.

### [lingshuCell.yaml](records/lingshuCell.yaml)

- `protocols[4]` — **confidence=uncertain** — The prose calls this a per-perturbation Spearman correlation of predicted and observed log-fold changes over observed FDR<0.05 genes, but the printed equation uses the previously defined absolute-delta vectors. The signed-versus-absolute construction is therefore unresolved.
- `reporting_pipelines[2]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [luoDirectionConstrained2025.yaml](records/luoDirectionConstrained2025.yaml)

- `reporting_pipelines[2]` — **status=unresolved** — For each held-out response, count the selected genes whose predicted mean expression lies within five percent of the observed mean and divide by twenty. The paper does not publish the implementation or exact across-condition reducer for this diagnostic.

### [martensEnhancingGenerativePerturbation2024a.yaml](records/martensEnhancingGenerativePerturbation2024a.yaml)

- `reporting_pipelines[0]` — **status=not_publicly_documented** — The paper reports one value with uncertainty but does not state the exact perturbation- and fold-level reduction; retain the atomic protocol but exclude it from aggregation-scheme comparisons.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — The paper does not state the exact DE test/ranking statistic or the score reduction.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — The paper reports one value with uncertainty but does not state the exact perturbation- and fold-level reduction.
- `reporting_pipelines[3]` — **status=not_publicly_documented** — The paper does not state the exact DE test/ranking statistic or the score reduction.

### [mejjadScDisentangleSequentialDisentanglement2026.yaml](records/mejjadScDisentangleSequentialDisentanglement2026.yaml)

- `protocols[6]` — **confidence=uncertain** — The supplementary Wasserstein-accuracy diagnostic is explicitly gene-wise marginal, making marginal-distribution the strongest available interpretation for the ordinary Wasserstein score. No public code is accessible and the paper still does not publish the order, ground cost, estimator, or ordinary score's exact across-gene reducer, so those implementation details remain unresolved.
- `protocols[11]` — **confidence=uncertain** — Official source tables establish a binary 0/100 score per perturbation rather than a continuous normalized rank. The pattern is consistent with top-1 retrieval of the matching prediction using an observed response as query and MAE as distance. Query direction, candidate pool, centering, strictness, and tie handling remain inferred because the linked scDisentangle repository is private/unavailable and no archive was found.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — The supplementary Wasserstein-accuracy diagnostic is explicitly gene-wise marginal, making marginal-distribution the strongest available interpretation for the ordinary Wasserstein score. No public code is accessible and the paper still does not publish the order, ground cost, estimator, or ordinary score's exact across-gene reducer, so those implementation details remain unresolved.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [pertMind.yaml](records/pertMind.yaml)

- `reporting_pipelines[0]` — **status=not_publicly_documented** — Accuracy for detecting changed versus strong-no-effect target-gene labels over eligible held-out-cell-line triplets. The paper reports standard deviation over five runs, but neither the paper nor the released project/inference repository exposes the exact reduction order over examples, held-out cell lines, and runs.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — Unweighted mean of class-wise F1 for differential-expression detection.
- `reporting_pipelines[2]` — **status=not_publicly_documented** — Accuracy for Up-versus-Down direction among experimentally changed target genes.
- `reporting_pipelines[3]` — **status=not_publicly_documented** — Unweighted mean of Up and Down class-wise F1 among experimentally changed target genes.

### [pertTF.yaml](records/pertTF.yaml)

- `protocols[0]` — **confidence=uncertain** — CellEval-derived observed-versus-predicted DEG overlap for each perturbation-by-cell-type condition. The paper does not expose the exact CellEval version, DE implementation, N rule, or final reduction across conditions.
- `protocols[1]` — **confidence=uncertain** — CellEval-derived agreement of observed and predicted differential-expression direction; exact significance-set construction and final reduction are not publicly specified.
- `protocols[2]` — **confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `protocols[3]` — **confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — CellEval-derived observed-versus-predicted DEG overlap for each perturbation-by-cell-type condition. The paper does not expose the exact CellEval version, DE implementation, N rule, or final reduction across conditions.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — CellEval-derived agreement of observed and predicted differential-expression direction; exact significance-set construction and final reduction are not publicly specified.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `reporting_pipelines[3]` — **status=unresolved, confidence=uncertain** — Observed DEG status versus a continuous prediction-derived effect score for each condition. Exact label threshold and score construction are not stated in the paper.
- `reporting_pipelines[4]` — **status=unresolved** — Pearson across genes between predicted and observed control-relative pseudobulk effects for each perturbation-by-cell-type condition; final condition reduction is not stated.
- `reporting_pipelines[5]` — **status=unresolved** — Mean absolute error between predicted and observed pseudobulk expression for each condition; final condition reduction is not stated.
- `reporting_pipelines[6]` — **status=unresolved** — Mean absolute error between predicted and observed control-relative pseudobulk effects.
- `reporting_pipelines[7]` — **status=unresolved** — Direct comparison of predicted and observed perturbed population embeddings; final aggregation across cell types and genotypes is not stated.

### [perturbNet.yaml](records/perturbNet.yaml)

- `reporting_pipelines[0].steps[0]` — **confidence=uncertain** — The paper reports a mean across test perturbation scores from five splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[1].steps[0]` — **confidence=uncertain** — The paper reports a median across test perturbation scores from five splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[2].steps[0]` — **confidence=uncertain** — The paper reports a mean across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[3].steps[0]` — **confidence=uncertain** — The paper reports a median across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[4].steps[0]` — **confidence=uncertain** — The paper reports a mean across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.
- `reporting_pipelines[5].steps[0]` — **confidence=uncertain** — The paper reports a median across test perturbation scores from repeated splits but does not state whether scores are pooled or split summaries are first computed.

### [prePR-CT.yaml](records/prePR-CT.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Coefficient of determination across genes between predicted and observed post-perturbation mean-expression vectors. Figures variously show bootstrap means or distributions across held-out cell-type/compound cases, so no single post-metric reduction is asserted across all contexts.
- `reporting_pipelines[1]` — **status=unresolved** — Coefficient of determination between predicted and observed mean-expression vectors on the observed-data top-100 DEG panel.
- `reporting_pipelines[2]` — **status=unresolved** — Coefficient of determination across genes between predicted and observed per-gene standard-deviation vectors.
- `reporting_pipelines[3]` — **status=unresolved** — Coefficient of determination between predicted and observed per-gene standard-deviation vectors on the observed-data top-100 DEG panel.

### [scCVAE.yaml](records/scCVAE.yaml)

- `protocols[4]` — **confidence=uncertain** — Gaussian-kernel bandwidth and estimator convention are not documented; cell batches contain 32 cells.
- `protocols[5]` — **confidence=uncertain** — Gaussian-kernel bandwidth and estimator convention are not documented; cell batches contain 32 cells.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [scDCA.yaml](records/scDCA.yaml)

- `protocols[0]` — **confidence=uncertain** — The source defines DEGs relative to the cell-line-matched initial control profile. It does not document the DEG test or whether each run pools task conditions into one R-squared value versus reducing separate condition-level values.
- `reporting_pipelines[0]` — **status=unresolved, confidence=uncertain** — The paper establishes five random data splits/runs and reports their mean plus standard error, but it does not identify the preceding within-run construction; conditions may be pooled into one R-squared value or scored separately and then reduced. The known seed aggregation therefore cannot be encoded as a complete ordered ReportingPipeline.

### [scDFM.yaml](records/scDFM.yaml)

- `protocols[2]` — **confidence=uncertain** — Elementwise MSE across rows of predicted and real cell matrices. The paper does not explain how generated and observed cells are paired, even though its formula requires row correspondence; this is not a proper distribution distance.
- `protocols[3]` — **confidence=uncertain** — Elementwise MSE across rows of predicted and real cell matrices. The paper does not explain how generated and observed cells are paired, even though its formula requires row correspondence; this is not a proper distribution distance.
- `protocols[4]` — **confidence=uncertain** — Elementwise MAE across rows of predicted and real cell matrices. The paper does not explain the required generated-to-observed cell pairing.
- `protocols[5]` — **confidence=uncertain** — Elementwise MAE across rows of predicted and real cell matrices. The paper does not explain the required generated-to-observed cell pairing.
- `protocols[10]` — **confidence=uncertain** — The appendix defines this as the average L1 difference between predicted and observed gene-wise Pearson-correlation vectors across cells, i.e. a gene-correlation-matrix discrepancy. The main text calls it pointwise reconstruction Pearson Delta, so the record follows the only explicit formula and preserves the terminology conflict.
- `protocols[11]` — **confidence=uncertain** — The appendix defines this as the average L1 difference between predicted and observed gene-wise Pearson-correlation vectors across cells, i.e. a gene-correlation-matrix discrepancy. The main text calls it pointwise reconstruction Pearson Delta, so the record follows the only explicit formula and preserves the terminology conflict.
- `reporting_pipelines[2]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[10]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[11]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [scDisInFact.yaml](records/scDisInFact.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Centroids are computed separately for myeloid, oligodendrocyte, and tumor cells. The exact aggregation across cell types is not documented. The target is model-denoised for scDisInFact but raw for comparators.
- `reporting_pipelines[1]` — **status=unresolved** — Centroids are computed separately for myeloid, oligodendrocyte, and tumor cells. The exact aggregation across cell types is not documented. The target is model-denoised for scDisInFact but raw for comparators.
- `reporting_pipelines[2]` — **status=unresolved** — Centroids are computed separately for myeloid, oligodendrocyte, and tumor cells. The exact aggregation across cell types is not documented. The target is model-denoised for scDisInFact but raw for comparators.

### [scLambda.yaml](records/scLambda.yaml)

- `protocols[3]` — **confidence=uncertain** — The paper reports a top-20-DE W2 variant, but the available Jurkat code evaluates a measured nonzero-variance gene panel rather than top-20 DE genes; the exact executed top-20 implementation is not publicly documented.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[3].steps[0]` — **confidence=uncertain** — The exact executed reduction for the reported top-20-DE W2 variant is not present in the released notebook.

### [scPerb.yaml](records/scPerb.yaml)

- `protocols[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [scVIDR.yaml](records/scVIDR.yaml)

- `protocols[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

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

### [squidiff.yaml](records/squidiff.yaml)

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

- `protocols[3]` — **confidence=uncertain** — The printed formula is |topN_true intersection topN_pred|/|topN_pred|. Because both sets have size N, it is algebraically identical to the paper's Overlap@N formula. The value of N is not specified publicly, so feature_k remains unset.
- `protocols[4]` — **confidence=uncertain** — The printed formula is |topN_true intersection topN_pred|/N, algebraically identical to the paper's Precision@N formula because the predicted set also has size N. The source nevertheless reports both columns. N is not specified publicly, so feature_k remains unset.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [sugimotoTranscriptionFactorRegulatory2026.yaml](records/sugimotoTranscriptionFactorRegulatory2026.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Pearson correlation across all genes represented in the evaluated regulatory/embedding model, computed separately for each TF-knockdown experiment; Figure 4 shows the resulting distributions rather than one universal reduced score.
- `reporting_pipelines[1]` — **status=unresolved** — MSE across all modeled genes between predicted and observed knockdown-minus-control vectors, computed per TF-knockdown experiment and transformed with log2 for Figure 4. The monotone display transform is not treated as a separate wide-table metric family.

### [tanBioDSNN2025.yaml](records/tanBioDSNN2025.yaml)

- `protocols[0]` — **confidence=uncertain** — Squared error on truth-selected top-20 response genes. The printed formula and prose do not expose the exact perturbation-level and test-set reduction, so aggregation-dependent analyses must exclude this record.
- `protocols[1]` — **confidence=uncertain** — Fraction of truth-selected top-20 response-gene predictions lying within 5% of the observed mean expression value; exact zero-denominator handling and final reduction are not documented.
- `protocols[2]` — **confidence=uncertain** — Pearson across all genes between predicted and observed mean perturbation-minus-control expression vectors; exact final reduction is not documented.
- `reporting_pipelines[0]` — **status=not_publicly_documented, confidence=uncertain** — Squared error on truth-selected top-20 response genes. The printed formula and prose do not expose the exact perturbation-level and test-set reduction, so aggregation-dependent analyses must exclude this record.
- `reporting_pipelines[1]` — **status=not_publicly_documented, confidence=uncertain** — Fraction of truth-selected top-20 response-gene predictions lying within 5% of the observed mean expression value; exact zero-denominator handling and final reduction are not documented.
- `reporting_pipelines[2]` — **status=not_publicly_documented, confidence=uncertain** — Pearson across all genes between predicted and observed mean perturbation-minus-control expression vectors; exact final reduction is not documented.

### [unlasting.yaml](records/unlasting.yaml)

- `protocols[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[2]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `protocols[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[0]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[1]` — **status=unresolved, confidence=uncertain** — The required score reduction could not be fully encoded.
- `reporting_pipelines[2]` — **status=unresolved, confidence=uncertain** — The required score reduction could not be fully encoded.
- `reporting_pipelines[3]` — **status=unresolved** — The required score reduction could not be fully encoded.
- `reporting_pipelines[4]` — **status=unresolved, confidence=uncertain** — The required score reduction could not be fully encoded.
- `reporting_pipelines[5]` — **status=unresolved, confidence=uncertain** — The required score reduction could not be fully encoded.

### [vci.yaml](records/vci.yaml)

- `protocols[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[1]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [wangPredictingDrugResponses2025.yaml](records/wangPredictingDrugResponses2025.yaml)

- `protocols[4]` — **confidence=uncertain** — GeomLoss SampleLoss between predicted and observed single-cell expression distributions on the top-50 observed DE genes. The entropic regularization and other SampleLoss arguments are not reported, so exact implementation comparison remains unavailable.
- `reporting_pipelines[0]` — **status=unresolved** — R2 across genes between predicted and observed post-perturbation condition means; negative values are replaced with zero. The paper shows condition/split distributions but does not specify one universal reduction reused across every scenario.
- `reporting_pipelines[1]` — **status=unresolved** — Pearson correlation across top-50 observed DE genes between predicted and observed log-fold-change vectors.
- `reporting_pipelines[2]` — **status=unresolved** — Spearman correlation across top-50 observed DE genes between predicted and observed log-fold-change vectors; reported for detailed condition-level analyses rather than the full headline comparison.
- `reporting_pipelines[3]` — **status=unresolved** — Fraction of the selected genes for which predicted and observed mean log-fold changes have the same sign, computed separately per drug-by-cell-type condition.
- `reporting_pipelines[4]` — **status=unresolved, confidence=uncertain** — GeomLoss SampleLoss between predicted and observed single-cell expression distributions on the top-50 observed DE genes. The entropic regularization and other SampleLoss arguments are not reported, so exact implementation comparison remains unavailable.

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

### [x-pert.yaml](records/x-pert.yaml)

- `reporting_pipelines[0]` — **status=not_publicly_documented** — PCC is computed across genes within each test perturbation. The paper reports a bar mean with replicate variability but does not release the exact score-reduction code, so aggregation is excluded from scheme comparisons.
- `reporting_pipelines[1]` — **status=not_publicly_documented** — PCC is computed across observed significant DEGs within each perturbation; the exact perturbation/replicate reduction is not released.

### [yanCellRFTReinforcementFineTuning2026.yaml](records/yanCellRFTReinforcementFineTuning2026.yaml)

- `protocols[3]` — **confidence=uncertain** — Overlap between predicted and observed significant-DE sets; the paper delegates exact thresholds and overlap formula to an unpinned Cell-Eval implementation.
- `protocols[4]` — **confidence=uncertain** — Precision of the predicted significant-DE set against the observed significant-DE set; exact calling defaults are inherited from unpinned Cell-Eval.
- `protocols[5]` — **confidence=uncertain** — Agreement of observed and predicted up/down directions over Cell-Eval's eligible DE genes.
- `protocols[6]` — **confidence=uncertain** — Spearman rank agreement of predicted and observed log-fold changes over Cell-Eval's eligible DE genes.
- `protocols[7]` — **confidence=uncertain** — AUROC for distinguishing observed DE from non-DE genes using the predicted response score; exact Cell-Eval score construction is unpinned.
- `protocols[8]` — **confidence=uncertain** — AUPRC for identifying observed DE genes from the predicted response score; exact Cell-Eval score construction is unpinned.
- `protocols[9]` — **confidence=uncertain** — Spearman correlation across perturbations between observed and predicted counts of significant DE genes.
- `reporting_pipelines[3]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[4]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[5]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[6]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[7]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.
- `reporting_pipelines[8]` — **confidence=uncertain** — No additional structured explanation; inspect the linked YAML record.

### [zhangBuildingVirtualCell2026.yaml](records/zhangBuildingVirtualCell2026.yaml)

- `reporting_pipelines[0]` — **status=unresolved** — Wasserstein-1 between weight-normalized predicted and observed empirical cell-state populations. The exact across-time reduction is not stated in the main text.
