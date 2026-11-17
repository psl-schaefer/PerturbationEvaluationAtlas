# Retrieval-based evaluation

Retrieval-based evaluation converts predicted responses into rankings over candidate perturbations and asks whether relevant interventions appear near the top.

Common formulations include:

- **Retrieval rank:** use an observed response as the query and rank predicted responses.
- **Transposed retrieval rank:** use a prediction as the query and rank observed responses, exposing response collapse.
- **Hit retrieval:** define multiple relevant perturbations from observed data or prior biology and evaluate a predicted ranking with AUROC, average precision, or recall at a budget.
- **Phenocopy retrieval:** recover perturbations whose observed effects resemble an anchor response.

## Practical considerations

- Define the query, candidate set, hit truth, scoring representation, distance, ranking orientation, and summary statistic.
- A single-hit retrieval rank can penalize biologically equivalent candidates.
- Prior-knowledge hits may reward models that already encode the same prior.
- Retrieval can be more aligned with experimental prioritization than a per-condition absolute error, but it answers a different question.

## Related evaluation components

[Cross-perturbation evaluation](#/framework/cross-perturbation), [effect-size evaluation](#/framework/effect-size-evaluation), and [aggregation and stratification](#/framework/aggregation-reporting).
