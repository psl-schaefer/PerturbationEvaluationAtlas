# Baseline normalization

Raw metric scores are often hard to interpret in isolation because their scale depends on the representation, metric, and perturbation effect size. Baseline normalization transforms a raw score relative to one or more reference predictions so scores reflect genuine predictive gain beyond simple alternatives.

## Negative reference

A negative reference anchors the score of an uninformative or simple baseline predictor, such as:

- **No-change baseline:** predicting that perturbed cells remain identical to unperturbed controls.
- **Training-mean baseline:** predicting the average perturbed response observed across training perturbations (which captures shared systematic perturbation shifts).

Common transformations report the difference from the baseline, the error ratio relative to the baseline, or improvement clipped at zero (note that clipping hides how far below baseline weak models fall).

Zhang et al. report Skill as $1 - \mathrm{SSE}_{\mathrm{model}}/\mathrm{SSE}_{\mathrm{reference}}$. For held-out study families, positive Skill means the model improves on predicting zero response. For globally held-out targets in the development panel, it means the model improves on the outer-fold training mean. The same numerical score therefore denotes an improvement over different predictors [@zhangMeasurementAllocationLimits2026].

## Positive reference

A positive reference approximates the attainable ceiling set by experimental reproducibility—most commonly a **technical duplicate**, constructed by splitting observed cells for each perturbation into two disjoint subsets and scoring one subset against the other. Rescaling a model score between the negative reference and the positive reference expresses what fraction of the empirically attainable gap is closed.

## Practical considerations

- Every reference predictor must obey the exact same train–test split constraints as evaluated models.
- Normalization between negative and positive references is only interpretable when the protocol consistently separates positive references from uninformative negative references (see [Guiding criteria](#/criteria)).
- Technical-duplicate scores depend on cell count and split construction; shared noisy controls can inflate both model and baseline scores unless [independent controls](#/framework/effect-isolation) are used [@nicolSpuriousCorrelationInflates2026].
- Report behavior outside the reference interval rather than silently clipping scores.

## Related evaluation components

[Guiding criteria](#/criteria), [aggregation and stratification](#/framework/aggregation-reporting), and [perturbation-effect isolation](#/framework/effect-isolation).
