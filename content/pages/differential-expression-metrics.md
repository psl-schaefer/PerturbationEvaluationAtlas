# Differential-expression metrics

Differential-expression metrics compare gene-level summaries obtained by contrasting a perturbation response with a reference population. The evaluated object may be a continuous score, ranked gene list, thresholded DEG set, or direction label.

Examples include correlation of log fold changes, [Top-K overlap](#/framework/topk-overlap), [Jaccard similarity](#/framework/jaccard-similarity), [precision, recall & Macro-F1](#/framework/deg-classification-f1), [AUROC](#/framework/auroc), [AUPRC](#/framework/auprc), and [directionality agreement](#/framework/directionality-agreement).

## Interpretation

These protocols target gene-level changes that often guide biological interpretation and experimental follow-up. They inherit every material choice in the underlying differential-expression pipeline.

## Practical considerations

- Record the reference population, normalization, statistical method, covariates, multiple-testing correction, threshold, ranking score, and effective sample size.
- Selecting observed DEGs before evaluation can ignore false positive predicted changes outside the selected set.
- AUPRC and AUROC answer different ranking questions; prevalence and the high-score region affect interpretation.
- Model outputs that directly predict support or direction should remain distinct from full-expression generation.

## Related evaluation components

[Perturbation-effect isolation](#/framework/effect-isolation), [feature selection](#/framework/feature-selection), and [retrieval-based evaluation](#/framework/retrieval-based-evaluation).
