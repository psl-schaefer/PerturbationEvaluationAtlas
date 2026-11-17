# Assessing evaluation protocols

An evaluation protocol is itself a measurement instrument. Before treating its output as evidence about a model, it is useful to examine whether it measures the intended capability reliably and at an acceptable cost.

The framework organizes these checks around:

- **Benchmark validity:** does the task and split support the intended claim?
- **Task alignment and interpretability:** does the protocol answer a scientifically useful question?
- **Signal recovery:** can it distinguish informative predictions or replicate-like references from uninformative alternatives?
- **Complementarity:** do reported protocols capture distinct aspects of prediction quality?
- **Scalability and estimation error:** is the score computationally feasible and statistically stable in the available sample regime?

## Practical considerations

These criteria do not define one universal protocol. A suitable evaluation depends on the output type, downstream use, biological context, and benchmark claim. Diagnostics should be reported as conditional evidence rather than converted into unconditional declarations that a metric is “good” or “bad.”

The Atlas provides a vocabulary and evidence base for this discussion; community-aligned guidelines remain a next step [@schaferTowardsPrincipledEvaluation2026].
