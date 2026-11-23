# Towards principled evaluation of virtual cells

### Evaluation practice varies

Evaluation protocols differ substantially across studies, making it difficult to interpret and compare reported model performance—and therefore to judge whether the field is making genuine progress. [Explore the Atlas](#/atlas) · [See the analysis](#/analysis/evaluation-diversity)

### A shared taxonomy

We organize the choices that define evaluation protocols, making differences between approaches explicit and providing a shared vocabulary for comparison and discussion. [Explore the taxonomy](#/framework)

### Guiding criteria

We propose five criteria to guide the choice of evaluation protocols. **Work in progress and open for discussion.** [View the guiding criteria](#/criteria)

[Read the preprint](https://doi.org/10.64898/2026.07.23.740433)

![Graphical abstract showing perturbation experiments, virtual-cell models, the evaluation-protocol design space, and model selection.](/assets/graphical-abstract.svg)

## How are virtual cells currently evaluated? [Explore the Atlas](#/atlas)

Predicting single-cell responses to perturbations is a central task for emerging virtual-cell models. We systematically reviewed evaluation practices for this task across model papers, public model releases, independent benchmark papers, and community challenges. Even sources evaluating the same prediction task on the same dataset often used different evaluation protocols. Ideally, an evaluation protocol should reflect the scientific question a model is expected to answer or the application it is intended to support. In practice, the rationale for choosing a particular representation or metric was often not made explicit.

Choosing an evaluation protocol that reflects the intended use becomes particularly important when models trade off different aspects of performance rather than one model performing best under every protocol. Results reported across the literature already suggest such trade-offs. To examine these trade-offs, we conducted a controlled benchmark using predictions from a selection of models and observed that model rankings and the model identified as best-performing changed across response representations and metrics. [See the analysis](#/analysis/evaluation-diversity) of how much evaluation practice diverges and how often the choice of protocol changes the winning model.

For model developers, this makes it unclear which aspects of performance they should optimize. For researchers seeking to use these models, it is difficult to judge which model is suited to their intended use.

## Better evaluation requires community discussion [Contribute](#/contribute)

Different protocols answer different questions. A control-centered comparison asks whether a model recovers how each perturbation differs from untreated cells; centering against the average perturbed state instead asks whether it captures what distinguishes one perturbation from the others. Similarly, a pseudobulk profile may summarize the dominant response in a relatively homogeneous cell-line perturbation screen, whereas in an organoid perturbation screen it may average over responses that vary with cell type or state. The appropriate protocol therefore depends on the biological system and the intended use.

No single evaluation protocol will suit every task or application. Without greater alignment on what should be evaluated and why, time and compute may be spent optimizing scores that do not reflect performance in the intended use. Machine-learning researchers who understand the models, computational and experimental biologists who can translate intended applications into biologically meaningful benchmarks, statisticians who understand high-dimensional comparison and estimation, and everyone working between these communities must come together to decide which capabilities matter and how to evaluate them.

## A shared language for evaluation [Explore the Framework](#/framework)

We developed a taxonomy that systematically organizes the choices that define an evaluation protocol. Describing protocols using the same vocabulary makes their differences easier to identify and provides a common basis for comparison and discussion. By separating representation from metric, the taxonomy makes explicit how the same metric can be used to ask different questions. For example, Pearson correlation can assess agreement in absolute expression, recovery of changes from control, or recovery of patterns that distinguish one perturbation from others. The [Evaluation Framework](#/framework) explains the taxonomy and the relationships among its components. The [Evaluation Atlas](#/atlas) shows how these components have been combined in model papers, public model releases, independent benchmarks, and community challenges.

## Explore evaluation choices in practice [Open scPertEval](https://github.com/Virtual-Cell-Research-Community/scPertEval)

scPertEval brings reference implementations of diverse evaluation protocols together within a single software framework. Researchers can use it to apply alternative representations and metrics to the same model predictions, test how evaluation choices affect the conclusions, and construct evaluation suites suited to a particular task or application. These experiments can inform discussions about appropriate protocols for different intended uses.

## Starting points for discussion [View the Guiding Criteria](#/criteria)

As an initial contribution to this discussion, we propose five criteria to guide the choice of evaluation protocols:

1. Benchmark Validity
2. Task Alignment & Interpretability
3. Signal Recovery
4. Complementarity
5. Scalability & Estimation Error

These criteria are neither ranked nor intended as a universal recipe. They are a work in progress and should evolve through community discussion and empirical evidence. We welcome criticism, alternative perspectives, and contributions that help turn these starting points into useful evaluation guidance, and invite you to [contribute to the discussion](#/contribute).
