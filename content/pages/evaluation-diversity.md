# Evaluation practice diverges, and the choice of protocol changes which model wins

Works that address the same prediction task rarely evaluate their models in the same way: for 84–94% of pairs of such works, not one evaluation protocol is shared. In a controlled benchmark, these differences are not cosmetic. Depending on the task, 16–72% of pairs of literature protocols select different best-performing models from the same predictions.

## How much do evaluation protocols differ?

We described every evaluation reported in the Atlas as a protocol: one combination of seven evaluation choices from the [Evaluation Framework](#/framework): [population summarization](#/framework/population-summarization) (representation), [embedding](#/framework/embedding), [perturbation-effect isolation](#/framework/effect-isolation), [feature selection](#/framework/feature-selection), target-gene policy, feature weighting, and [metric](#/framework/metrics). The census covers 210 works (167 model papers, 37 benchmark papers, and 6 community challenges) that together report 717 distinct protocols.

Works were grouped into prediction tasks by intervention modality and order (for example, single genetic perturbations) and by the data available from the target context: perturbation responses (few-shot) or only control cells (zero-shot). We report the six tasks with at least 20 works.

For every pair of works in a task, we asked whether they share a protocol. Because most works report several protocols, two works share a protocol if **at least one** protocol of each matches on every choice compared. The charts show the opposite: the share of pairs of works that disagree.

```chart
census-disagreement
```

Taken one at a time (left), four choices are rarely contested: at most 15% of pairs disagree on the representation, embedding, effect isolation, or feature weighting. Feature selection (46–62%), the metric (27–51%), and the target-gene policy (31–49%) are where works part ways.

Combined (right), the disagreement accumulates. Once feature selection is added, 62–74% of pairs share no protocol; with all seven choices, 84–94% do not. A row adds its choice to every row above it, so how much a row adds depends on the order of the choices, which here follows the taxonomy.

## Do these differences change which model wins?

To test whether the divergence matters, we scored the same model predictions under every protocol that the literature uses repeatedly. Starting from the Atlas, we took each protocol family reported by at least two independent works and implementable in [scPertEval](https://github.com/Virtual-Cell-Research-Community/scPertEval): 115 families, of which 115, 115, and 103 apply to the three benchmark tasks.

- **Genetic single, few-shot:** perturbation generalization on Replogle K562 essential genes, with perturbed genes held out in five folds. Ten models and three baselines.
- **Genetic single, zero-shot:** genetic context transfer across four cell lines (K562, RPE1, HepG2, Jurkat), each held out in turn. Four models and three baselines.
- **Chemical single, zero-shot:** chemical context transfer across the three sci-Plex 3 cell lines (A549, K562, MCF7). Six models and three baselines.

The baselines are the training mean of each fold (Fold mean), a linear model, and No change (the control profile). Under each protocol, scores were averaged within each fold and then across folds, and the model with the best average is the winner. Two protocols are compared on the evaluation units both of them define.

```chart
ranking-task-disagreement
```

The winner depends on the protocol for most pairs in the perturbation-generalization and chemical tasks. In genetic context transfer, the training mean wins under 105 of the 115 protocols, so few pairs disagree on the winner, but the order of the remaining models still changes often.

```chart
ranking-winner-shares
```

### Which evaluation choices matter?

To attribute changes to individual choices, we compared protocol pairs that differ in exactly one evaluation choice and agree on all others. A choice is shown for a task when it has at least 10 such matched pairs.

```chart
ranking-choice-sensitivity
```

Changing the representation changes the winner in 77% of matched pairs in the chemical task and 25% in both genetic tasks. Feature selection matters for perturbation generalization (32%) and the chemical task (42%) but hardly at all for genetic context transfer (5%).

```chart
ranking-switches
```

## Explore any pair of protocols

Pick a task and a first protocol, then change one evaluation choice or several. The chart shows how every model's rank moves between the two protocols.

```chart
protocol-explorer
```

## Data and reproducibility

This page is a frozen snapshot that matches the [preprint](https://doi.org/10.64898/2026.07.23.740433). The Atlas keeps growing, so counts elsewhere on this site can differ from the census here. The snapshot was exported by [scPertEval-reproducibility](https://github.com/Virtual-Cell-Research-Community/scPertEval-reproducibility), which records every input and rule.

```chart
analysis-provenance
```
