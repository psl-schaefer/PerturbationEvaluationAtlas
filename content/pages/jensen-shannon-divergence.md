# Jensen–Shannon divergence

For observed and predicted cell-state compositions $\mathbf{p}^{(\mathrm{obs})}, \mathbf{p}^{(\mathrm{pred})} \in \Delta^{K-1}$ with midpoint $\mathbf{m} = \frac{1}{2}(\mathbf{p}^{(\mathrm{obs})} + \mathbf{p}^{(\mathrm{pred})})$, the Jensen–Shannon divergence is

$$
d_{\mathrm{JS}}\!\left(\mathbf{p}^{(\mathrm{obs})}, \mathbf{p}^{(\mathrm{pred})}\right)
=
\frac{1}{2} D_{\mathrm{KL}}\!\left(\mathbf{p}^{(\mathrm{obs})} \,\middle\|\, \mathbf{m}\right)
+
\frac{1}{2} D_{\mathrm{KL}}\!\left(\mathbf{p}^{(\mathrm{pred})} \,\middle\|\, \mathbf{m}\right),
$$

where $D_{\mathrm{KL}}(\mathbf{p}\|\mathbf{q}) = \sum_{k=1}^{K} p_k \log(p_k / q_k)$. Its square root $\sqrt{d_{\mathrm{JS}}}$ satisfies the triangle inequality and is a proper metric (the Jensen–Shannon distance).

## Interpretation

Jensen–Shannon divergence treats cell-state proportions as discrete probability distributions. Compared with total variation distance, it penalizes relative discrepancies more smoothly and remains symmetric and finite even when cell states have zero proportion in one distribution.

## Practical considerations

- Record the logarithm base (natural log gives an upper bound of $\ln 2$; base-2 log bounds the divergence in $[0, 1]$) and specify whether divergence or its square-root distance is reported.
- Requires no pseudocounts for zeros because $m_k = 0$ only when both $p_k^{(\mathrm{obs})}$ and $p_k^{(\mathrm{pred})}$ are zero.
- Evaluates only discrete cell-state proportions, not gene-expression accuracy within each state.

## Related evaluation components

[Composition metrics](#/framework/composition-metrics), [total variation distance](#/framework/total-variation-distance), and [Aitchison distance](#/framework/aitchison-distance).
