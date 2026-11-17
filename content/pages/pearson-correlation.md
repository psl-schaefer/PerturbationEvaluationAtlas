# Pearson correlation

For observed and predicted centroid vectors $\mathbf{y}^{(obs)}$ and $\mathbf{y}^{(pred)}$, Pearson correlation is

$$
r = \frac{\sum_g (y_g^{(obs)}-\bar y^{(obs)})(y_g^{(pred)}-\bar y^{(pred)})}
{\sqrt{\sum_g (y_g^{(obs)}-\bar y^{(obs)})^2}\sqrt{\sum_g (y_g^{(pred)}-\bar y^{(pred)})^2}}.
$$

Pearson distance is commonly defined as $1-r$.

## Interpretation

Pearson correlation measures linear association across evaluated features. It emphasizes agreement in relative patterns and is unchanged by a positive affine rescaling of either vector. It does not measure absolute effect magnitude.

## Practical considerations

- Pearson correlation is undefined when either evaluated vector is constant.
- On absolute expression, strong baseline expression can dominate perturbation-associated changes.
- On control-centered deltas, it measures directional agreement in the perturbation effect but can be unstable when the observed effect is close to zero.
- Reusing the same noisy control estimate in predictions and targets can spuriously inflate correlation; independent-control scoring avoids that shared noise [@nicolSpuriousCorrelationInflates2026].

## Related evaluation components

[Perturbation-effect isolation](#/framework/effect-isolation), [feature selection and weighting](#/framework/feature-selection), and [population summarization](#/framework/population-summarization).
