# L2 distance & mean squared error

The Euclidean distance is

$$
\|\mathbf{y}^{(obs)}-\mathbf{y}^{(pred)}\|_2 =
\sqrt{\sum_{g=1}^{G}(y_g^{(obs)}-y_g^{(pred)})^2}.
$$

Mean squared error is

$$
\operatorname{MSE}=\frac{1}{G}\sum_{g=1}^{G}(y_g^{(obs)}-y_g^{(pred)})^2.
$$

On a fixed evaluation set, L2, squared L2, and MSE are monotonic transformations or constant rescalings and therefore preserve model ordering.

## Interpretation

Squared error measures absolute discrepancy and penalizes large feature-wise errors strongly. Unlike correlation or cosine, it is sensitive to global response magnitude.

## Practical considerations

- MSE depends on expression scale and cannot be compared directly across arbitrary normalizations.
- Many weakly changing features can dominate an unweighted all-gene average.
- Report whether the comparison uses absolute expression, control-centered deltas, or another reference-derived representation.

The reference population also affects the error of the observed effect estimate. Kernfeld compared subtracting the control mean with subtracting a mean pooled over other perturbations. Under the derivation’s independent, equal-variance sampling model, a larger reference pool reduces sampling variance and can lower MSE when that reduction exceeds the squared bias introduced by the other perturbations [@kernfeld2025mse].

## Related evaluation components

[Normalization](#/framework/normalization), [feature selection and weighting](#/framework/feature-selection), and [baseline normalization](#/framework/baseline-normalization).
