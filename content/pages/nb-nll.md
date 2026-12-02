# Negative-binomial negative log-likelihood

The negative-binomial (NB) negative log-likelihood extends [Poisson NLL](#/framework/poisson-nll) to overdispersed single-cell count distributions. For each gene $g$, mean $\hat{\mu}_g^{(\mathrm{pred})}$ and inverse-dispersion (size) parameter $\hat{\theta}_g^{(\mathrm{pred})}$ are fitted to the predicted cells, allowing

$$
\operatorname{Var}(X_g) = \mu_g + \frac{\mu_g^2}{\theta_g}.
$$

The observed cell counts are then evaluated under the fitted per-gene marginals and averaged across cells and genes:

$$
d_{\mathrm{NBNLL}}\!\left(\mathcal{X}^{(\mathrm{obs})}, \mathcal{X}^{(\mathrm{pred})}\right)
=
-\frac{1}{N_G}\sum_{g=1}^{N_G}
\frac{1}{N_{\mathrm{obs}}}\sum_{n=1}^{N_{\mathrm{obs}}}
\log p_{\mathrm{NB}}\!\left(x_{ng}^{(\mathrm{obs})}; \hat{\mu}_g^{(\mathrm{pred})}, \hat{\theta}_g^{(\mathrm{pred})}\right).
$$

## Interpretation

Unlike Poisson NLL, negative-binomial NLL accounts for gene-specific overdispersion in single-cell RNA-seq counts, penalizing models that match mean expression while misestimating cell-to-cell count variability. For fixed dispersion $\theta_g$ on a given observed dataset, **negative-binomial deviance** is twice the difference between this negative log-likelihood and the saturated model's negative log-likelihood, differing from NB NLL only by a data-dependent additive constant and scale factor of two. Because genes are modeled independently, it does not capture cross-gene covariance.

## Practical considerations

- Directional: one population supplies the fitted parameters $(\hat{\mu}_g, \hat{\theta}_g)$ and the other is scored under them.
- Dispersion estimation can be unstable for sparsely expressed genes or perturbations with few cells; record any regularization or lower bounds on $\hat{\mu}_g$ and $\hat{\theta}_g$.
- Appropriate for raw counts (with library-size or exposure handling), not log-transformed expression.

## Related evaluation components

[Marginal distribution metrics](#/framework/marginal-distribution-metrics), [Poisson NLL](#/framework/poisson-nll), and [joint-distribution metrics](#/framework/joint-distribution-metrics).
