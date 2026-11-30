# Total variation distance

Given observed and predicted cell-state composition vectors $\mathbf{p}^{(\mathrm{obs})}, \mathbf{p}^{(\mathrm{pred})} \in \Delta^{K-1}$ over $K$ predefined cell groups ($p_k \ge 0$, $\sum_{k=1}^K p_k = 1$), the total variation distance is

$$
d_{\mathrm{TV}}\!\left(\mathbf{p}^{(\mathrm{obs})}, \mathbf{p}^{(\mathrm{pred})}\right)
=
\frac{1}{2}\sum_{k=1}^{K}\left|p_k^{(\mathrm{obs})} - p_k^{(\mathrm{pred})}\right|.
$$

## Interpretation

Total variation distance ranges from $0$ (identical compositions) to $1$ (disjoint support) and equals the largest probability-mass discrepancy assigned to any subset of cell states. Equivalently, it is the minimum fraction of predicted cells whose state assignment would need to change to match the observed composition.

## Practical considerations

- Directly emphasizes absolute proportion errors; large shifts in abundant cell states contribute more than equivalent relative shifts in rare subpopulations.
- Remains well-defined without pseudocounts when one or both compositions contain zero proportions.
- Depends directly on the cell-state taxonomy and annotation procedure used to assign predicted cells to groups.

## Related evaluation components

[Composition metrics](#/framework/composition-metrics), [Jensen–Shannon divergence](#/framework/jensen-shannon-divergence), and [Aitchison distance](#/framework/aitchison-distance).
