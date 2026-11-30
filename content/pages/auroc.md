# AUROC (DE ranking)

Using binary observed DEG labels $\ell_g^{(a)} := \mathbf{1}[g \in \mathcal{D}^{(a,\mathrm{obs})}]$ and a continuous predicted DE ranking score $s_g^{(a,\mathrm{pred})}$ (such as $-\log_{10}(q_g^{(a,\mathrm{pred})})$, $|T_g^{(a,\mathrm{pred})}|$, or $|\eta_g^{(a,\mathrm{pred})}|$), the area under the receiver operating characteristic curve (AUROC) sweeps all decision thresholds to trade off true-positive rate against false-positive rate.

Equivalently, AUROC equals the probability that a randomly chosen observed DEG receives a higher predicted score than a randomly chosen non-DE gene (with ties scored at $0.5$).

## Interpretation

AUROC measures global ranking quality across the full gene list and is invariant to monotone transformations of the predicted score, making it robust to poor calibration of predicted $p$-values or effect scales. Its random baseline is fixed at $0.5$ regardless of observed DEG prevalence.

## Practical considerations

- Because AUROC weights all rank positions equally across the full transcriptome, a model can achieve a high AUROC while still placing many false positives among the top-ranked candidate genes.
- Prefer [AUPRC](#/framework/auprc) or [Top-K overlap](#/framework/topk-overlap) when the intended use prioritizes a small high-precision shortlist for wet-lab follow-up.
- Undefined when the observed DEG set is empty or includes every gene; record how empty-truth perturbations are handled.

## Related evaluation components

[Differential-expression metrics](#/framework/differential-expression-metrics), [AUPRC](#/framework/auprc), and [Top-K overlap](#/framework/topk-overlap).
