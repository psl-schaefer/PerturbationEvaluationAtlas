# Kolmogorov–Smirnov statistic

For each feature $g$, define the empirical cumulative distribution functions (ECDFs) of the observed and predicted cell populations,

$$
F_g^{(\mathrm{obs})}(z) = \frac{1}{N_{\mathrm{obs}}}\sum_{n=1}^{N_{\mathrm{obs}}} \mathbf{1}\!\left[x_{ng}^{(\mathrm{obs})} \le z\right],
\qquad
F_g^{(\mathrm{pred})}(z) = \frac{1}{N_{\mathrm{pred}}}\sum_{n'=1}^{N_{\mathrm{pred}}} \mathbf{1}\!\left[x_{n'g}^{(\mathrm{pred})} \le z\right].
$$

The two-sample Kolmogorov–Smirnov (KS) statistic is the maximum absolute vertical deviation between the two ECDFs, averaged across features to obtain a condition-level score:

$$
T_g^{\mathrm{KS}} = \sup_{z \in \mathbb{R}} \left|F_g^{(\mathrm{obs})}(z) - F_g^{(\mathrm{pred})}(z)\right|,
\qquad
d_{\mathrm{KS}}\!\left(\mathcal{X}^{(\mathrm{obs})}, \mathcal{X}^{(\mathrm{pred})}\right)
=
\frac{1}{N_G}\sum_{g=1}^{N_G} T_g^{\mathrm{KS}}.
$$

## Interpretation

Unlike mean-focused statistics such as Welch's $t$-test, the KS statistic responds to differences in variance, skewness, zero fraction, and multimodality across cells. Its values are bounded in $[0, 1]$, making per-gene discrepancies directly comparable on a common scale.

## Practical considerations

- Sensitivity is highest near the bulk of the distribution and lower in the extreme tails.
- In sparse scRNA-seq data, differences in the dropout fraction (mass at zero) can dominate $T_g^{\mathrm{KS}}$.
- Because genes are compared one by one, identical marginals yield zero KS distance even when gene–gene correlations differ completely.

## Related evaluation components

[Marginal distribution metrics](#/framework/marginal-distribution-metrics), [Welch's t-statistic](#/framework/welch-t-statistic), and [joint-distribution metrics](#/framework/joint-distribution-metrics).
