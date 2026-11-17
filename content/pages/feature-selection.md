# Feature selection & weighting

Feature selection determines which genes or transformed features contribute to evaluation. Feature weighting retains a feature set but changes the contribution of individual features.

Common selections include all measured genes, highly expressed genes, highly variable genes, differentially expressed genes, known target genes, and fixed model-output panels. Weights may be uniform or derived from effect sizes, significance, pathway membership, reliability, or other prior information.

## Interpretation

Restricting evaluation to strongly responsive genes focuses the score on the most visible perturbation effects. Evaluating all genes asks whether a model reproduces the broader profile, but many weakly changing features can dilute the contribution of the affected subset. Neither choice is universally preferable; the feature universe must match the benchmark question.

## Practical considerations

- State whether features were selected from observed outcomes, predictions, training data, or external knowledge.
- Truth-derived DEG selection is part of the evaluation protocol and should not be described as model input.
- Report the exact $K$, ranking statistic, threshold, and reference population where applicable.
- Feature weighting can turn a familiar metric into a different construction and should be recorded explicitly.

## Related evaluation components

Feature selection is often coupled to [differential-expression metrics](#/framework/differential-expression-metrics) and can substantially change [centroid](#/framework/centroid-metrics) or [joint-distribution](#/framework/joint-distribution-metrics) comparisons.
