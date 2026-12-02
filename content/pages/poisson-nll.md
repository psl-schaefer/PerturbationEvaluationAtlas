# Poisson negative log-likelihood

Count likelihoods evaluate cell-level gene marginals directly on raw UMI counts rather than pseudobulk means. For each feature $g$, a Poisson model with rate $\hat{\lambda}_g^{(\mathrm{pred})} > 0$ is fitted to the predicted cell population, and the observed cell counts are scored under that fitted marginal:

$$
d_{\mathrm{PoisNLL}}\!\left(\mathcal{X}^{(\mathrm{obs})}, \mathcal{X}^{(\mathrm{pred})}\right)
=
-\frac{1}{N_G}\sum_{g=1}^{N_G}
\frac{1}{N_{\mathrm{obs}}}\sum_{n=1}^{N_{\mathrm{obs}}}
\log p_{\mathrm{Pois}}\!\left(x_{ng}^{(\mathrm{obs})}; \hat{\lambda}_g^{(\mathrm{pred})}\right),
$$

where

$$
\log p_{\mathrm{Pois}}(x; \lambda) = x \log \lambda - \lambda - \log(x!).
$$

## Interpretation

Poisson negative log-likelihood captures mean-dependent count variance ($\operatorname{Var}(X_g) = \lambda_g$) at the single-cell level. Equivalently, **Poisson deviance** rescales the difference between this negative log-likelihood and the saturated model's negative log-likelihood by a factor of two; for a fixed observed dataset, Poisson NLL and Poisson deviance differ only by an additive constant and constant factor of two, so they induce identical model rankings. However, because real scRNA-seq counts are typically overdispersed relative to a Poisson model, the [negative-binomial negative log-likelihood](#/framework/nb-nll) is often preferred when within-condition variability exceeds Poisson sampling noise.

## Practical considerations

- Requires raw count inputs with explicit handling of cell-specific library size or exposure; do not conflate with continuous log-expression marginal NLLs.
- The score is directional: swapping which population supplies $\hat{\lambda}_g$ and which is evaluated changes the result.
- Like all marginal distribution metrics, it evaluates each gene independently and ignores gene–gene co-expression structure.

## Related evaluation components

[Marginal distribution metrics](#/framework/marginal-distribution-metrics), [negative-binomial NLL](#/framework/nb-nll), and [normalization](#/framework/normalization).
