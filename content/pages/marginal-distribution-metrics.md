# Marginal distribution metrics

Marginal distribution metrics compare observed and predicted cells separately for each feature and then aggregate the feature-level scores.

Examples include [Poisson NLL](#/framework/poisson-nll) and [negative-binomial NLL](#/framework/nb-nll) (equivalently, Poisson or negative-binomial deviance up to a data-dependent constant), [Welch's t-statistic](#/framework/welch-t-statistic), [Wilcoxon–Mann–Whitney statistics](#/framework/rank-sum-statistic), and [Kolmogorov–Smirnov statistics](#/framework/kolmogorov-smirnov).

## Interpretation

These metrics can detect feature-wise changes in variance, skewness, or multimodality that disappear after pseudobulking. Because they treat features separately, they do not capture gene–gene covariance or other dependence structure.

## Practical considerations

- The per-feature distribution family or test statistic and the cross-feature aggregation are both required to define the protocol.
- A gene-wise t statistic mainly reflects mean shifts; a Kolmogorov–Smirnov statistic can respond to broader shape changes.
- Marginal likelihoods require the expression scale and distributional assumptions to be stated.
- Cell-level values are not independent biological replicates; the evaluation interpretation should not be conflated with inferential testing.

## Related evaluation components

[Population summarization](#/framework/population-summarization), [feature selection and weighting](#/framework/feature-selection), and [joint distribution metrics](#/framework/joint-distribution-metrics).
