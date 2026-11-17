# L1 distance & mean absolute error

The L1 distance between centroid vectors is

$$
\|\mathbf{y}^{(obs)}-\mathbf{y}^{(pred)}\|_1 =
\sum_{g=1}^{G}|y_g^{(obs)}-y_g^{(pred)}|.
$$

Mean absolute error divides this quantity by the number of evaluated features:

$$
\operatorname{MAE}=\frac{1}{G}\sum_{g=1}^{G}|y_g^{(obs)}-y_g^{(pred)}|.
$$

## Interpretation

L1 and MAE measure absolute feature-wise error and preserve response magnitude. For a fixed feature set they differ only by a constant factor and therefore induce the same ranking.

## Practical considerations

L1 penalizes large individual errors less aggressively than squared-error constructions. Its numerical scale still depends on normalization, feature count, expression space, and whether the vectors are reference-centered.

## Related evaluation components

[Normalization](#/framework/normalization), [feature selection and weighting](#/framework/feature-selection), and [perturbation-effect isolation](#/framework/effect-isolation).
