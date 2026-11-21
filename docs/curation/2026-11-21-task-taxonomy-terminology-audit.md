# Task-taxonomy terminology audit

Date: 2026-11-21

Status: exploratory terminology audit; no production taxonomy decision is recorded here.

## Question

Which reader-facing terms can describe perturbation-response prediction tasks without overloading `mixed`, while remaining readable and aligned with language used in the primary literature?

The audit focuses on three concepts that the current `perturbation_modality × generalization_target` pair conflates:

1. what kind of intervention defines the evaluated condition;
2. which coordinate of that condition is held out;
3. whether perturbed responses from the target biological context are available to the model.

## Executive finding

The primary literature supports keeping these concepts separate.

- **Intervention type and arity** describe the biological intervention: single gene, gene combination, single compound, compound combination, or cytokine/signaling perturbation.
- **Held-out aspect** describes what must be predicted: context, intervention identity, combination, dose, or time point. Several aspects can be held out simultaneously.
- **Target-context data** describes whether the model receives perturbed examples from the target context. This is the distinction that papers variously call zero-shot, few-shot, transfer, or adaptation.

Dose and time are not intervention types. A single-compound condition simultaneously has a compound identity, dose, time point, and biological context. D-SPIN makes the issue especially clear: its evaluated object is a **two-compound intervention at a held-out point in a two-dimensional dose grid**. It is both a compound combination and a dose-interpolation task, not one or the other ([primary paper](https://doi.org/10.1016/j.cell.2026.04.028); [curated evidence](../../database/records/dspin.yaml#L8-L29)).

The most robust public vocabulary is therefore not one flat task enum. It is a small composition of independently understandable fields.

## Representative primary-paper designs

| Case | Language used by the paper | Actual holdout design | Proposed classification |
| --- | --- | --- | --- |
| MapPFN on IFN-gamma melanoma | “few-shot” and “zero-shot” | In both settings, half of the target-context treatments are evaluated. The other half is included in training for few-shot and omitted for zero-shot. The treatment identities occur in other contexts. | Single-gene intervention; context held out; target-context data either controls only or perturbation responses available. ([primary paper](http://arxiv.org/abs/2601.21092); [evidence](../../database/records/mapPFN.yaml#L37-L71)) |
| Global cell-state and gene-program representations | “few-shot perturbation prediction” and “zero-shot model” | A ridge map is fitted from 5–200 measured target-context gene perturbations and evaluated on the remaining genes. | Single-gene intervention; context transfer; target-context perturbation responses available. ([primary paper](https://doi.org/10.64898/2026.05.16.725005); [evidence](../../database/records/panGlobalCellstateGeneprogram2026.yaml#L25-L60)) |
| HyperMap | “adapted using a small number of seed perturbations” | One donor or cell line is left out, then 10 or 20 seed perturbations from that target context are used before evaluating the remaining conditions. | Single-gene or single-compound intervention; context held out; target-context perturbation responses available. ([primary paper](https://doi.org/10.64898/2026.04.23.720505); [evidence](../../database/records/hyperMap.yaml#L8-L41)) |
| C3TL | “unseen perturbation effects” and held-out test contexts | Compound, gene, and cytokine benchmarks each reserve a target context, while 8% of target-context conditions train the model and 90% are tested. | Intervention modality remains dataset-specific; context held out; target-context perturbation responses available. ([primary paper](http://arxiv.org/abs/2603.13051); [evidence](../../database/records/c3tl.yaml#L8-L63)) |
| State | “underrepresented context” | Thirty percent of drug, cytokine, or genetic perturbation conditions from a target context are available during training; the remaining context–intervention pairs are evaluated. | Intervention modality remains dataset-specific; context held out; target-context perturbation responses available. ([primary paper](https://doi.org/10.1016/j.cell.2026.07.052); [evidence](../../database/records/state.yaml#L8-L37)) |
| PIE | “unseen contexts,” “unseen perturbations,” and “jointly unseen contexts and perturbations” | Four cell lines are used to separate context holdout, intervention holdout, and their joint holdout. | Single-gene intervention; held-out aspects represented as a set rather than `mixed`. ([primary paper](https://doi.org/10.64898/2026.10.02.756297); [evidence](../../database/records/pie.yaml#L8-L46)) |
| GEARS | “novel multigene perturbations” | Held-out two-gene conditions are stratified by whether zero, one, or both constituent genes were individually represented in training. | Gene-combination intervention with arity 2; exact combination held out; constituent support retained as detail, not a new task. ([primary paper](https://doi.org/10.1038/s41587-023-01905-6); [evidence](../../database/records/gears.yaml#L8-L30)) |
| scLAMBDA | “single-gene” and “two-gene perturbation datasets” | Single-gene identities are split 75/25; double-gene conditions follow the GEARS constituent-gene split. | Single-gene or gene-combination intervention; intervention identity or exact combination held out. ([primary paper](https://doi.org/10.1101/2024.12.04.626878); [evidence](../../database/records/scLambda.yaml#L76-L87)) |
| CPA and chemCPA | “held out perturbation combinations,” “OOD drugs,” and held-out high doses | The paper separately evaluates high-dose prediction, entirely held-out compounds, drug combinations, and double-gene combinations. | Single compound + dose; single compound + identity; compound combination; or gene combination. ([primary paper](https://doi.org/10.15252/msb.202211517); [evidence](../../database/records/cpa.yaml#L8-L100), [task wording](../../database/records/cpa.yaml#L114-L190)) |
| Knowledge-driven drug framework | “two zero-shot protocols” | One protocol holds out cell-line–drug pairs while the drug remains profiled elsewhere; the other removes every response profile for selected drugs. Both are called zero-shot. | Single-compound intervention; held-out aspects are respectively context–intervention pair and intervention identity. This demonstrates that naked “zero-shot” is ambiguous. ([primary paper](https://doi.org/10.1038/s42256-026-01286-w); [evidence](../../database/records/fengKnowledgedrivenFrameworkPredicting2026.yaml#L69-L80)) |
| PertDiffBench | “cross-cell-type prediction,” “compound perturbation generalization,” and “temporal imputation” | The temporal task trains on 0, 2, 8, and 10 hours and evaluates intermediate 4- and 6-hour responses. | Single-compound intervention; time point held out; interpolation retained as a detail. ([primary paper](https://doi.org/10.64898/2026.06.13.732013); [evidence](../../database/records/songPertDiffBenchBenchmarkingDiffusion2026.yaml#L41-L74)) |
| D-SPIN | “unseen dosage combination conditions” and “interpolated” responses | The model learns from single-drug dose series and some two-drug conditions, then predicts missing points in the two-drug dose grid. | Compound-combination intervention with arity 2; dose held out; interpolation retained as a detail. ([primary paper](https://doi.org/10.1016/j.cell.2026.04.028); [evidence](../../database/records/dspin.yaml#L8-L29)) |

## Terminology alternatives for target-context data

### Alternative A: Zero-shot versus few-shot

**Advantages**

- Short and familiar.
- MapPFN and the global cell-state paper use the terms explicitly for the intended contrast: no perturbed target-context examples versus some target-context examples.

**Problems**

- `Zero-shot` is not stable without a qualifier. The drug-prediction literature uses it for both unseen context–drug pairs and entirely unprofiled drugs.
- `Few-shot` implies a small number of examples, but there is no community-wide numerical boundary. C3TL uses 8%, State uses 30%, MapPFN uses half, and other papers use fixed seed counts.

**Assessment**

Use only as qualified display language, such as **zero-shot context transfer** or **few-shot target-context adaptation**, when it matches the paper's own framing. Do not make a source-independent numerical few-shot threshold.

### Alternative B: Context transfer versus context adaptation

**Advantages**

- `Transfer` and `adaptation` are both common in the primary-paper language.
- Avoids implying a universal shot count.

**Problems**

- Both zero-shot and response-supervised settings are forms of context transfer.
- `Adaptation` implies a distinct adaptation or fine-tuning stage, while some methods jointly train on the available target-context responses.

**Assessment**

Useful for generated descriptions, but not sufficiently literal as the only database value.

### Alternative C: Controls only versus perturbation responses available

**Advantages**

- Directly states the scientifically relevant difference.
- Makes no claim about the number of examples or the model's training procedure.
- Remains valid when target-context controls are used in both settings.

**Problems**

- Less idiomatic than zero-shot/few-shot.
- Needs the surrounding label **Target-context data** to read naturally.

**Assessment**

Best canonical reader-facing filter:

> **Target-context data:** Controls only / Perturbation responses available

The interface can add a source-faithful badge such as `zero-shot`, `few-shot`, or `adapted` when the paper uses that term.

### Alternative D: Held-out context versus partially observed context

**Advantages**

- Close to split mechanics.

**Problems**

- “Held-out context” can falsely suggest that controls from the target context are unavailable.
- “Partially observed” invites percentage-based subdivisions that are unnecessary for the Atlas navigation.

**Assessment**

Suitable for curator details, not the primary public labels.

### Terms to avoid as standalone task labels

- **Zero-shot**: the held-out axis is unspecified.
- **OOD**: papers use it for interventions, contexts, pairs, doses, and combinations.
- **Mixed**: it conflates genuine joint holdouts, pooled reporting, and unresolved evidence.
- **Single dose** or **single time point**: these are values of condition coordinates, not intervention classes.

## Recommended minimal classification

### 1. Intervention

Store two fields: modality and arity. Generate compact labels from them.

| Modality | Arity | Reader label |
| --- | --- | --- |
| Genetic | 1 | Single-gene perturbation |
| Genetic | 2 or more | Gene-combination perturbation; use “two-gene” when arity is exactly 2 |
| Compound | 1 | Single-compound perturbation |
| Compound | 2 or more | Compound-combination perturbation; use “two-compound” when arity is exactly 2 |
| Cytokine/signaling | 1 | Cytokine/signaling perturbation |
| Cytokine/signaling | 2 or more | Cytokine/signaling combination |
| Other | any | Source-specific intervention label |

`Mixed` is not an intervention. If a source reports separate modality-specific scores, create separate contexts. If it irreducibly pools modalities, keep one **multi-modal reported panel** above the dataset-specific task layer rather than attributing mixed modality to every constituent dataset.

### 2. Held-out aspect

Represent this as a set because real tasks can hold out more than one coordinate.

- Biological context
- Intervention identity
- Exact combination
- Dose
- Time point

Examples:

- PIE's joint task: `{biological context, intervention identity}`.
- CPA high-dose task: `{dose}`.
- PertDiffBench temporal imputation: `{time point}`.
- D-SPIN two-drug dose grid: `{dose}` with a compound-combination intervention.
- A held-out two-gene condition: `{exact combination}` with a gene-combination intervention.

Interpolation versus extrapolation and constituent support such as GEARS `0/2`, `1/2`, and `2/2` should remain structured details. They can appear in the detail drawer without multiplying the navigation taxonomy.

### 3. Target-context data

Use one binary navigation field:

- **Controls only**: no perturbed response from the target biological context is available to the model.
- **Perturbation responses available**: at least one non-evaluated perturbed response from the target context is available; every evaluated condition remains withheld.

Do not subdivide this field by percentages or counts. Preserve reported counts, fractions, and source wording in descriptive metadata only.

If the evaluated response itself is used to fit or adapt the model, the evaluation is response-informed reconstruction and falls outside the intended Atlas prediction scope.

## Suggested interface composition

Avoid one overloaded `Task` selector. A compact three-filter design is both more readable and more faithful:

1. **Intervention**
   - Single gene
   - Gene combination
   - Single compound
   - Compound combination
   - Cytokine/signaling
2. **Held out**
   - Context
   - Intervention
   - Combination
   - Dose
   - Time point
3. **Target-context data**
   - Controls only
   - Perturbation responses available

The interface can generate plain-language summaries rather than exposing the cross-product:

- “Single-gene response across a held-out context; controls only”
- “Single-gene response across a held-out context; target-context perturbations available”
- “Held-out two-gene combination”
- “Held-out dose of a single compound”
- “Held-out time point after a single-compound treatment”
- “Held-out dose combination of two compounds”

Source terminology remains visible as provenance: `zero-shot`, `few-shot`, `OOD`, `temporal imputation`, `dose interpolation`, or the paper's exact wording.

## Decisions still requiring agreement

1. Whether the public filter should use the literal **Controls only / Perturbation responses available** wording, or show **Zero-shot transfer / Target-context adaptation** with literal definitions in tooltips.
2. Whether cytokines should be grouped under a broader **signaling/biologic perturbation** category or retained as the narrower current `cytokine` modality.
3. Whether `Intervention identity` is useful as a public held-out filter, given the decision not to distinguish context transfer by whether the same intervention was observed in another context.

