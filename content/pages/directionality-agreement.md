# Directionality agreement

Directionality agreement measures whether predicted perturbation effects match the sign (up- versus down-regulation) of the observed response. Let $\mathcal{G}^{(a,\cap)}_{\mathrm{DE}} = \mathcal{D}^{(a,\mathrm{obs})} \cap \mathcal{D}^{(a,\mathrm{pred})}$ denote genes called differentially expressed in both ground truth and prediction. The DE direction match score is

$$
\operatorname{DirMatch}(a)
=
\frac{1}{\left|\mathcal{G}^{(a,\cap)}_{\mathrm{DE}}\right|}
\sum_{g \in \mathcal{G}^{(a,\cap)}_{\mathrm{DE}}}
\mathbf{1}\!\left[\operatorname{sign}\!\left(\eta_g^{(a,\mathrm{pred})}\right) = \operatorname{sign}\!\left(\eta_g^{(a,\mathrm{obs})}\right)\right],
$$

whenever $|\mathcal{G}^{(a,\cap)}_{\mathrm{DE}}| > 0$. Variants instead evaluate sign agreement over a fixed set of top-$K$ observed DEGs rather than the intersection of called DEG sets.

## Interpretation

Directionality agreement asks a biologically direct question—whether a model gets the direction of gene regulation right—without requiring exact effect-size magnitudes. Because it conditions on a selected gene set, it complements set-recovery metrics such as [Jaccard similarity](#/framework/jaccard-similarity) and [Top-K overlap](#/framework/topk-overlap).

## Practical considerations

- When evaluated on the intersection $\mathcal{D}^{(a,\mathrm{obs})} \cap \mathcal{D}^{(a,\mathrm{pred})}$, the score can appear high even if a model recovers only a handful of DEGs; always report it alongside overlap or recall.
- Clearly distinguish intersection-based direction match from sign accuracy evaluated on observed top-$K$ DEGs, as the two behave differently when predicted effects are weak.
- Specify how empty overlaps ($|\mathcal{G}^{(a,\cap)}_{\mathrm{DE}}| = 0$) and exact zeros ($\eta_g = 0$) are handled.

## Related evaluation components

[Differential-expression metrics](#/framework/differential-expression-metrics), [precision, recall & Macro-F1](#/framework/deg-classification-f1), and [Jaccard similarity](#/framework/jaccard-similarity).
