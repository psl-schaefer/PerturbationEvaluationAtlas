# AUPRC (DE recovery)

To evaluate differentially expressed gene (DEG) recovery as a ranking problem, define binary truth labels from the observed DEG set $\mathcal{D}^{(a,\mathrm{obs})}$,

$$
\ell_g^{(a)} := \mathbf{1}\!\left[g \in \mathcal{D}^{(a,\mathrm{obs})}\right],
$$

and assign each gene a continuous predicted ranking score $s_g^{(a,\mathrm{pred})}$ derived from predicted DE evidence—for example, $-\log_{10}(q_g^{(a,\mathrm{pred})})$ or $|\eta_g^{(a,\mathrm{pred})}| \cdot \mathbf{1}[q_g^{(a,\mathrm{pred})} < \alpha]$. Genes are ranked by $s_g^{(a,\mathrm{pred})}$, and the area under the precision–recall curve (AUPRC) summarizes precision across recall thresholds.

## Interpretation

AUPRC evaluates how well a model concentrates true observed DEGs near the top of its predicted ranking without requiring a fixed predicted DEG threshold. Because precision penalizes false positives in the high-score region, AUPRC is especially suited to candidate-gene prioritization settings where downstream biological validation budgets are limited.

## Practical considerations

- The random-ranking baseline equals the observed DEG prevalence $|\mathcal{D}^{(a,\mathrm{obs})}| / |\mathcal{G}|$, so raw AUPRC values are not directly comparable across perturbations with very different numbers of observed DEGs.
- State the exact estimator (average precision step-function sum versus trapezoidal interpolation) and how zero $p$-values are clipped before $-\log_{10}$ transformation.
- Report both the observed DEG definition ($\alpha$, effect-size cutoff, DE test) and the predicted ranking score.

## Related evaluation components

[Differential-expression metrics](#/framework/differential-expression-metrics), [AUROC](#/framework/auroc), and [Top-K overlap](#/framework/topk-overlap).
