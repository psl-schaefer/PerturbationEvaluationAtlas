# Guiding criteria for evaluation protocols

No single evaluation protocol suits every biological context or prediction task. Choosing a protocol therefore involves more than selecting a metric: it also involves the benchmark design, representation, score transformation, and reporting strategy. We currently organize this choice around five complementary criteria [@schaferTowardsPrincipledEvaluation2026].

## Benchmark validity

> Does the benchmark withhold the information required by the intended generalization task?

The train–test split, pretraining data, and evaluation procedure should match the generalization claim. Closely related training and test conditions, contaminated pretraining corpora, or representations fitted using held-out data can make performance appear stronger than the intended task warrants.

Gallone et al. traced an apparent perturbation-prediction result to a benchmark that supplied each test cell’s measured expression as input. An identity predictor achieved a perturbation-effect correlation of 1 on every split. On the Norman unseen-guide split, different inference paths mapped the same held-out labels to a negative-control guide, the first label alphabetically, or an all-zero Ridge input [@gallone2026].

## Task alignment & interpretability

> Does the evaluation protocol measure the aspect of prediction quality that matters for the intended use case, and can its values be meaningfully interpreted?

Different goals require different evidence. Experimental prioritization, realistic population generation, mechanistic interpretation, and uncertainty-aware screening do not necessarily favor the same protocols. Scores are most useful when their meaning and relevant reference points can be stated clearly.

## Signal recovery

> Is the evaluation protocol sensitive to the perturbation-response signal it is intended to measure?

A protocol should detect perturbation-specific effects rather than primarily reflecting technical variation, shared reference noise, or performance achievable by trivial baselines. Useful checks include control separation, perturbation discrimination, and comparisons with positive and negative references.

Borra tested metric sensitivity on the epistasis subset of the Adamson Perturb-seq screen by mixing cells from two perturbations in known proportions. At each proportion, the test asked how often a metric ranked an independent sample from the reference condition closer to the reference than the mixture [@BorraSilicoPerturbationSingle2024].

## Complementarity

> Do the components of the evaluation protocol capture distinct aspects of prediction quality rather than redundant ones?

Reporting several protocols is useful only when they add meaningfully different information. Highly correlated or mathematically similar components can create the appearance of broad evidence while repeatedly measuring the same behavior.

The CZI Virtual Cells Workshop recommended explaining the biological rationale for each metric, sharing versioned evaluation code, and documenting split and resampling procedures so others can reproduce the comparison [@fahsbenderBenchmarkingEvaluationAI2025].

## Scalability & estimation error

> Can the evaluation protocol be computed efficiently across large datasets, and estimated reliably from finite, high-dimensional samples?

Computational cost and statistical reliability both matter. A protocol may be conceptually well aligned yet remain impractical at atlas scale or unstable when evaluated with few cells and many features.

## How to use these criteria

These criteria are not ranked, do not define a universal recipe, and should not be collapsed into a single protocol-quality score. They provide a structure for discussing the trade-offs behind protocol choice. This problem-aware perspective is informed by related efforts such as *Metrics Reloaded*, while adapting the discussion to perturbation-response evaluation [@maier-heinMetricsReloadedRecommendations2024].

## Open questions for discussion

- Which predictive capabilities should a benchmark prioritize for a given scientific or experimental goal?
- How should evaluation protocols account for finite cell numbers, measurement noise, and variation in perturbation strength?
- Which complementary protocols can expose important model differences without obscuring them through aggregation?

These questions are starting points rather than an exhaustive agenda. We expect this collection to change as the community identifies additional evaluation needs and supporting evidence.

## Join the discussion

These criteria are deliberately open for discussion and revision. We welcome contributions that challenge the current framing, propose additional criteria, share relevant empirical evidence, or help translate these ideas into practical evaluation guidance. You can [propose a revision to the Guiding Criteria](https://github.com/psl-schaefer/PerturbationEvaluationAtlas/issues/new?template=guiding-criteria.yml), explore the other [contribution options](#/contribute), or [contact us directly](mailto:philipp.schaefer@uni-heidelberg.de).
