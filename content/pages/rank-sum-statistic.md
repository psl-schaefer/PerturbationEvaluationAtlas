# Wilcoxon–Mann–Whitney statistic

For each feature $g$, pool the $N_{\mathrm{obs}}$ observed and $N_{\mathrm{pred}}$ predicted cell values into $\mathcal{Z}^{(g)}$ and assign mid-ranks for ties. The observed rank-sum statistic and equivalent Mann–Whitney $U$ statistic are

$$
T_g^{\mathrm{RS}} = \sum_{n=1}^{N_{\mathrm{obs}}} \operatorname{rank}_{\mathcal{Z}^{(g)}}\!\left(x_{ng}^{(\mathrm{obs})}\right),
\qquad
T_g^{\mathrm{MWU}} = T_g^{\mathrm{RS}} - \frac{N_{\mathrm{obs}}(N_{\mathrm{obs}} + 1)}{2}.
$$

Standardizing $T_g^{\mathrm{MWU}}$ by its null mean $\mathbb{E}_0[T_g^{\mathrm{MWU}}] = N_{\mathrm{obs}} N_{\mathrm{pred}} / 2$ and tie-adjusted null variance $\operatorname{Var}_0[T_g^{\mathrm{MWU}}]$ yields a per-gene $z$-score whose absolute value can be averaged across genes:

$$
d_{\mathrm{MWU}}\!\left(\mathcal{X}^{(\mathrm{obs})}, \mathcal{X}^{(\mathrm{pred})}\right)
=
\frac{1}{N_G}\sum_{g=1}^{N_G}
\left|
\frac{T_g^{\mathrm{MWU}} - \mathbb{E}_0\!\left[T_g^{\mathrm{MWU}}\right]}{\sqrt{\operatorname{Var}_0\!\left[T_g^{\mathrm{MWU}}\right]}}
\right|.
$$

## Interpretation

As a rank-based nonparametric comparison, the Wilcoxon–Mann–Whitney statistic is robust to extreme expression outliers and monotone transformations of gene expression. It detects stochastic shifts between observed and predicted cell marginals without assuming Gaussianity.

## Practical considerations

- Standardized $z$-scores scale with $\sqrt{N_{\mathrm{obs}} N_{\mathrm{pred}} / (N_{\mathrm{obs}} + N_{\mathrm{pred}})}$, so unequal cell counts affect cross-perturbation comparability unless cells are subsampled or an effect-size scale (such as rank-biserial correlation) is used.
- High zero sparsity creates extensive ties; tie-corrected null variance should be used consistently.
- Ignores cross-gene co-expression structure because each gene is ranked independently.

## Related evaluation components

[Marginal distribution metrics](#/framework/marginal-distribution-metrics), [Welch's t-statistic](#/framework/welch-t-statistic), and [Kolmogorov–Smirnov statistic](#/framework/kolmogorov-smirnov).
