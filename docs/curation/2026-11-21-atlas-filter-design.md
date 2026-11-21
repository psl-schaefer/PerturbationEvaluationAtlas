# Evaluation Atlas filter design

Date: 2026-11-21

Status: agreed working design for a future prototype; the treatment of compound identity, dose, and time remains open. No production interface or database migration is specified here.

## Scope boundary

An evaluation belongs in the Atlas only when the complete observed response for every evaluated condition is withheld from fitting or adapting the evaluated model. Random cell holdouts within an already observed condition, response-informed reconstruction, denoising of measured effects, and target-specific fitting on the evaluated response are outside the prediction scope.

## Dataset membership

Selecting a dataset includes every qualifying paper that computes evaluation scores against observed responses from that dataset. Merely using the dataset for model training does not make a paper eligible under that dataset.

Multi-context evaluations are discoverable under every constituent dataset that serves as an evaluation target. They remain one evaluation context for counting and provenance; membership-based discovery must not duplicate a paper or protocol.

## Intervention-first navigation

The public filter flow is:

1. **Interventions**
2. **Datasets**
3. **Target-context data**

### Interventions

Interventions are multi-select and contain no `mixed` category:

- Single gene
- Gene combination
- Single compound
- Compound combination
- Cytokine/signaling

Selecting interventions determines the available dataset list. All matching datasets are included initially, and readers may exclude individual datasets. For a dataset containing several intervention types, only evaluation contexts matching the selected interventions contribute.

### Datasets

The dataset selector presents the datasets matching the selected interventions. Its initial state is expressed as, for example, **All 21 matching datasets**, not as a scientific dataset value named `all`.

### Target-context data

Target-context data uses two independently selectable values:

- Controls only ("zero-shot")
- Perturbation responses available ("few-shot")

Both may be selected initially. `All` is not a third scientific value; selecting both only means that this filter imposes no restriction.

The categories are not subdivided by counts or percentages. Reported seed counts, fractions, or training proportions remain descriptive provenance.

## Detailed support regimes

Combination-member support such as 0/2, 1/2, or 2/2 constituent genes in training is retained as an optional reporting stratum or evaluation-context detail. It does not create separate top-level tasks.

Interpolation versus extrapolation, exact seed counts, and other split geometry likewise remain details unless later evidence shows that they require a public filter.

## Filter semantics

A visible paper must have at least one qualifying evaluation context whose:

- intervention belongs to the selected intervention set;
- evaluation target belongs to the selected dataset set; and
- target-context data category belongs to the selected category set.

## Open drug-generalization question

The remaining design question is whether prediction across compound identity, dose, time, and compound combinations should be publicly distinguished, and whether those settings warrant different expectations for evaluation metrics or only different split provenance. This question must be resolved from concrete compound-screen and time-course evaluations before changing the public taxonomy.
