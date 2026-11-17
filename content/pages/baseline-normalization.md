# Baseline normalization

Baseline normalization transforms a raw score relative to one or more reference predictions. A lower reference might predict no perturbation effect or the training-set mean. A positive reference may approximate experimental reproducibility using disjoint technical duplicates.

## Interpretation

Normalized scores can answer whether a model improves over a simple alternative and how much of an empirically available performance range it closes. This is different from simply ranking models by raw score.

## Practical considerations

- Define every reference prediction and ensure it obeys the same split constraints as the model.
- A positive reference is only useful if the protocol reliably scores it better than an uninformative reference.
- Technical duplicates depend on cell count and split construction.
- Shared noisy controls can inflate both model and reference scores; [independent-control evaluation](#/framework/effect-isolation) avoids that shared term [@nicolSpuriousCorrelationInflates2026].
- Report behavior outside the nominal reference interval rather than silently clipping it.

## Related evaluation components

[Assessing evaluation protocols](#/framework/protocol-assessment), [aggregation and stratification](#/framework/aggregation-reporting), and [perturbation-effect isolation](#/framework/effect-isolation).
