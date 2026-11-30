# Precision, recall & Macro-F1

When DE evidence is discretized into gene-level labels, DEG prediction can be evaluated as a binary classification problem (DE vs. non-DE) or a three-class problem over down-regulated, unchanged, and up-regulated genes:

$$
c_g^{(a,\cdot)}
:=
\mathbf{1}\!\left[q_g^{(a,\cdot)} \le \alpha \;\land\; \eta_g^{(a,\cdot)} \ge \gamma\right]
-
\mathbf{1}\!\left[q_g^{(a,\cdot)} \le \alpha \;\land\; \eta_g^{(a,\cdot)} \le -\gamma\right]
\in \{-1, 0, +1\}.
$$

For each class $c$, precision, recall, and F1 are computed from class-wise counts $\operatorname{TP}_c, \operatorname{FP}_c, \operatorname{FN}_c$, and three-class Macro-F1 averages $\operatorname{F1}_c$ equally across all three classes:

$$
\operatorname{F1}_c(a)
=
\frac{2\,\operatorname{Precision}_c(a)\,\operatorname{Recall}_c(a)}
{\operatorname{Precision}_c(a) + \operatorname{Recall}_c(a)},
\qquad
\operatorname{MacroF1}(a)
=
\frac{1}{3}\sum_{c \in \{-1, 0, +1\}} \operatorname{F1}_c(a).
$$

## Interpretation

Because most genes are unchanged under a typical perturbation, raw accuracy is dominated by the majority non-DE class. Binary F1 focuses on positive DEG recovery, while three-class Macro-F1 weights down-regulated, unchanged, and up-regulated classes equally and incorporates regulatory direction directly.

## Practical considerations

- State how zero-denominator cases (for example, perturbations with no observed up- or down-regulated genes) are handled: setting $\operatorname{F1}_c = 0$ versus excluding absent classes changes averages substantially.
- Inherits sensitivity to DE calling cutoffs ($\alpha, \gamma$) and model calibration.
- Distinguish binary DEG classification from ternary direction classification when comparing scores across benchmarks.

## Related evaluation components

[Differential-expression metrics](#/framework/differential-expression-metrics), [Jaccard similarity](#/framework/jaccard-similarity), and [directionality agreement](#/framework/directionality-agreement).
