# Cosine similarity

For observed and predicted centroid vectors,

$$
\operatorname{CosineSim}(\mathbf{y}^{(obs)},\mathbf{y}^{(pred)}) =
\frac{(\mathbf{y}^{(obs)})^\top\mathbf{y}^{(pred)}}
{\|\mathbf{y}^{(obs)}\|_2\,\|\mathbf{y}^{(pred)}\|_2}.
$$

Cosine distance is commonly defined as $1-\operatorname{CosineSim}$.

## Interpretation

Cosine similarity measures angular agreement. It is invariant to positive global rescaling, so it emphasizes response direction rather than magnitude.

## Practical considerations

- Cosine similarity is undefined if either vector has zero Euclidean norm.
- On uncentered positive expression profiles, common baseline expression can produce high similarities.
- It is therefore often applied to control-centered delta vectors, where it describes agreement in perturbation direction.
- Near-zero observed effects make direction estimates unstable and require careful interpretation.

## Related evaluation components

[Perturbation-effect isolation](#/framework/effect-isolation), [feature selection and weighting](#/framework/feature-selection), and [effect-size evaluation](#/framework/effect-size-evaluation).
