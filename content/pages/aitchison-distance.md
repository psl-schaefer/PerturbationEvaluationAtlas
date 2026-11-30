# Aitchison distance

Aitchison distance compares cell-state compositions $\mathbf{p}^{(\mathrm{obs})}, \mathbf{p}^{(\mathrm{pred})} \in \Delta^{K-1}$ in log-ratio geometry. Applying the centered log-ratio (CLR) transformation

$$
\operatorname{clr}(\mathbf{p})_k = \log p_k - \frac{1}{K}\sum_{\ell=1}^{K} \log p_\ell,
$$

the Aitchison distance is the Euclidean distance between transformed vectors:

$$
d_{\mathrm{Ait}}\!\left(\mathbf{p}^{(\mathrm{obs})}, \mathbf{p}^{(\mathrm{pred})}\right)
=
\left\|\operatorname{clr}\!\left(\mathbf{p}^{(\mathrm{obs})}\right) - \operatorname{clr}\!\left(\mathbf{p}^{(\mathrm{pred})}\right)\right\|_2.
$$

## Interpretation

Aitchison distance respects the simplex geometry of compositional data: it is scale-invariant (depending only on ratios between cell-group proportions) and subcompositionally coherent. Fold-change errors in rare cell populations receive much greater weight than under total variation distance.

## Practical considerations

- Because $\log p_k$ is undefined at $p_k = 0$, practical use requires an explicit zero-handling strategy (such as pseudocount addition or multiplicative zero replacement), which can strongly influence scores when rare cell states are absent.
- Report the exact pseudocount or zero-replacement rule alongside the cell-state definitions.
- Appropriate when relative compositional shifts across all states—including rare populations—matter more than absolute cell-count fractions.

## Related evaluation components

[Composition metrics](#/framework/composition-metrics), [total variation distance](#/framework/total-variation-distance), and [Jensen–Shannon divergence](#/framework/jensen-shannon-divergence).
