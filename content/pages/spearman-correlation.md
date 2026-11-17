# Spearman correlation

Spearman correlation is Pearson correlation applied to the feature-rank vectors:

$$
\rho = \operatorname{PearsonCorr}\!\left(\operatorname{rank}(\mathbf{y}^{(obs)}),
\operatorname{rank}(\mathbf{y}^{(pred)})\right).
$$

Spearman distance is commonly $1-\rho$.

## Interpretation

Spearman correlation measures monotonic agreement in feature ordering. It is invariant to strictly monotonic transformations and ignores absolute differences in feature magnitude.

## Practical considerations

- Ties require an explicit ranking convention; average ranks are common.
- The score is undefined when either rank vector is constant.
- Rank agreement across thousands of weakly changing genes may not reflect recovery of the strongest perturbation effects.

## Related evaluation components

[Feature selection and weighting](#/framework/feature-selection) and [centroid metrics](#/framework/centroid-metrics).
