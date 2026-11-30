# Welch's t-statistic

For each gene $g$, let $y_g^{(\mathrm{obs})}, y_g^{(\mathrm{pred})}$ and $(\hat{\sigma}_g^{(\mathrm{obs})})^2, (\hat{\sigma}_g^{(\mathrm{pred})})^2$ denote the sample means and unbiased sample variances across $N_{\mathrm{obs}}$ observed and $N_{\mathrm{pred}}$ predicted cells. Welch's two-sample $t$-statistic is

$$
T_g^{\mathrm{Welch}}
=
\frac{y_g^{(\mathrm{obs})} - y_g^{(\mathrm{pred})}}
{\sqrt{\frac{(\hat{\sigma}_g^{(\mathrm{obs})})^2}{N_{\mathrm{obs}}} + \frac{(\hat{\sigma}_g^{(\mathrm{pred})})^2}{N_{\mathrm{pred}}}}}.
$$

A scalar perturbation-level discrepancy is commonly obtained by averaging absolute feature-wise statistics across genes,

$$
d_{\mathrm{Welch}}\!\left(\mathcal{X}^{(\mathrm{obs})}, \mathcal{X}^{(\mathrm{pred})}\right)
=
\frac{1}{N_G}\sum_{g=1}^{N_G} \left|T_g^{\mathrm{Welch}}\right|.
$$

## Interpretation

Welch's $t$-statistic scales mean differences by within-population variance and sample size, penalizing mean errors more strongly on low-variance genes. It primarily detects shifts in mean expression rather than higher-order shape changes such as skewness or multimodality.

## Practical considerations

- Because $N_{\mathrm{obs}}$ and $N_{\mathrm{pred}}$ enter the denominator directly, unequal cell counts across perturbations change the scale of the score even for identical effect sizes.
- Genes with near-zero variance in both populations require explicit numerical stabilization or filtering.
- Treats cells as evaluation samples rather than independent biological replicates.

## Related evaluation components

[Marginal distribution metrics](#/framework/marginal-distribution-metrics), [Kolmogorov–Smirnov statistic](#/framework/kolmogorov-smirnov), and [centroid metrics](#/framework/centroid-metrics).
