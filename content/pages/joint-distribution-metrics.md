# Joint distribution metrics

Joint distribution metrics compare the multivariate empirical populations of predicted and observed cells. Unlike centroid metrics, they retain within-population variation; unlike marginal metrics, they can respond to feature dependence.

Common constructions include:

- [Wasserstein distance](#/framework/wasserstein-distance)
- [Sinkhorn divergence](#/framework/sinkhorn-divergence)
- [Maximum mean discrepancy](#/framework/mmd)
- [Energy distance](#/framework/energy-distance)

## Practical considerations

These metrics can be expensive and statistically difficult to estimate when each perturbation has few cells relative to the feature dimension. They are therefore commonly calculated in lower-dimensional [embedding](#/framework/embedding) spaces or with approximations.

Unequal sample sizes can change empirical scores independently of model quality. Protocols should record subsampling, balancing, estimator choice, embedding, ground cost or kernel, and any regularization.

The GGE software exposes these choices for optimal transport, maximum mean discrepancy, and energy distance. For example, two MMD results can use different feature spaces or kernel bandwidths, both of which affect the reported discrepancy [@gge].
