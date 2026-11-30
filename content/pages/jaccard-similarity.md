# Jaccard similarity (DEG sets)

Given discrete observed and predicted DEG sets $\mathcal{D}^{(a,\mathrm{obs})}$ and $\mathcal{D}^{(a,\mathrm{pred})}$ obtained by thresholding DE evidence (for example, $q_g \le \alpha$ and $|\eta_g| \ge \gamma$), the Jaccard similarity (intersection over union) is

$$
\operatorname{Jaccard}(a)
=
\frac{\left|\mathcal{D}^{(a,\mathrm{obs})} \cap \mathcal{D}^{(a,\mathrm{pred})}\right|}
{\left|\mathcal{D}^{(a,\mathrm{obs})} \cup \mathcal{D}^{(a,\mathrm{pred})}\right|}.
$$

## Interpretation

Jaccard similarity ranges from $0$ (no shared DEGs) to $1$ (exact set identity) and penalizes both missed observed DEGs (false negatives) and excess predicted DEGs (false positives). Unlike fixed-$K$ overlap, it directly reflects whether a model predicts the right overall size of the DEG set under the chosen calling thresholds.

## Practical considerations

- Sensitive to calibration of predicted DE counts: a model that ranks genes well but systematically over- or under-calls DEGs will score poorly.
- Undefined when both $\mathcal{D}^{(a,\mathrm{obs})}$ and $\mathcal{D}^{(a,\mathrm{pred})}$ are empty; state explicitly whether empty–empty pairs are assigned $1$, $0$, or excluded from aggregation.
- Unsigned DEG-set Jaccard does not check whether overlapping genes agree in up- versus down-regulation; pair with [directionality agreement](#/framework/directionality-agreement) or signed classification metrics when direction matters.

## Related evaluation components

[Differential-expression metrics](#/framework/differential-expression-metrics), [Top-K overlap](#/framework/topk-overlap), and [precision, recall & Macro-F1](#/framework/deg-classification-f1).
