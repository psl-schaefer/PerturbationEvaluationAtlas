# A shared vocabulary for evaluating virtual-cell models

Single-cell perturbation models are evaluated with many different datasets, representations, metrics, score transformations, and reporting strategies. Those choices determine what a benchmark measures and can make apparently similar results difficult to compare.

The **Perturbation Evaluation Atlas** systematically organizes this design space. It provides a common vocabulary for describing evaluation protocols, maps how the literature combines their components, and records the evidence behind each curated implementation.

[Read the preprint](https://doi.org/10.64898/2026.07.23.740433) · [Explore the Evaluation Framework](#/framework) · [Open the Evaluation Atlas](#/atlas)

![Graphical abstract showing perturbation experiments, virtual-cell models, the evaluation-protocol design space, and model selection.](/assets/graphical-abstract.png)

## Why evaluation needs a shared language

Different protocols can ask genuinely different questions of the same model. A comparison of mean expression profiles does not measure the same properties as a comparison of single-cell distributions. Correlation on control-centered effects does not have the same interpretation as squared error on absolute expression. Aggregation can further hide or expose variation across perturbations and contexts.

The Atlas decomposes an evaluation protocol into **evaluation components**: representations of observed and predicted responses, the metric that compares them, optional cross-perturbation strategies and score transformations, and the reporting pipeline that produces the published result.

## What this resource provides

- An interactive framework for navigating evaluation choices and their relationships.
- An evidence-backed Atlas of protocols reported in model papers, independent benchmarks, and competitions.
- A filterable catalogue of the literature, datasets, prediction tasks, and generalization settings.
- A small curated catalogue of reusable evaluation software and benchmark frameworks.
- Practical considerations and open questions where the literature supports them.

## A foundation for discussion

This resource does not prescribe one universal metric or claim that evaluation guidelines are settled. Its immediate goal is to make evaluation choices explicit, comparable, and discussable. That shared language is a prerequisite for developing task-aligned community guidance.

The Atlas is a living resource. Its scope currently centers on intervention-conditioned single-cell response and cell-state prediction; inverse-design evaluation can be added as the field and its evaluation questions mature.

## Questions that remain open

- Which predictive capabilities should a benchmark prioritize for a given scientific or experimental goal?
- How should evaluation protocols account for finite cell numbers, measurement noise, and variation in perturbation strength?
- Which complementary protocols can expose important model differences without obscuring them through aggregation?

These are prompts for community discussion, not settled recommendations. The framework and curated evidence make the underlying choices explicit so that such guidance can be developed on firmer ground.
