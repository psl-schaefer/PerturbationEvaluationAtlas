# CellularAI integration assessment

**Assessment date:** 2026-11-20  
**Upstream source revision reviewed:** [`2e98d50459c14a1d81c557751d335ee4df1f19d3`](https://github.com/Illumina/CellularAI/commit/2e98d50459c14a1d81c557751d335ee4df1f19d3) (initial public release, 2026-11-19)  
**Implementation status:** CellularAI is catalogued as a public `model_release` source in [`database/records/cellularAI.yaml`](../database/records/cellularAI.yaml). It is searchable in the Atlas, but intentionally has no protocol, context, or metric-matrix cells. Promotion to a normal `model_paper` record is deferred until the announced manuscript or an official score artifact provides evaluation evidence precise enough to curate.

## Executive decision

There are two different meanings of “add CellularAI,” and they have different answers:

1. **Add it to the literature-backed Atlas matrix:** not cleanly yet. The Atlas is organized around public works and their reported evaluation protocols. Illumina's release post is a citable first-party webpage, and the Atlas already permits `webpage` works, but the post's main result is presented as performance relative to the full CellularAI system without defining the underlying atomic metric. The repository documents a precise evaluation harness, but does not publish CellularAI's corresponding score report. A public matrix row would therefore imply more evaluation evidence than is presently available.
2. **Run CellularAI as a model in a benchmark:** only with an appropriate training-summary bundle. The source code, configuration, tests, and a synthetic smoke test are public, but the released model is driven by separately supplied, access-controlled summaries. Raw-data preprocessing and summary generation are not included. There is no pretrained checkpoint that substitutes for those summaries.

The implemented integration is therefore a first-class, metric-free `model_release` record, followed by full curation when suitable evaluation evidence appears. This keeps the release discoverable without presenting the blog's qualitative result as an Atlas metric or mixing the model into the evaluation-software list.

## What is publicly available

- CellularAI 0.1.0 is an Apache-2.0 Python package with a `cellularai` command-line interface. It requires Python 3.12 or newer and depends on NumPy, pandas, h5py, PyYAML, SciPy, PyArrow, AnnData, and Numba. The repository documents Linux as required for parallel stages; serial stages can run wherever Python does. [Package metadata](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/pyproject.toml) and [installation guide](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/README.md#installation).
- The code implements preflight validation, per-context pooling and prediction, quality-gated assembly, local and Slurm orchestration, and an independent evaluation harness. The release includes tests and a fully synthetic smoke test that needs neither private data nor network access. [Repository README](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/README.md).
- There is no neural-network checkpoint or other public pretrained weight artifact. The operational equivalent is a **training summary bundle** containing per-reference effect, probability, scale, control, offset, and variance tables. A real prediction run requires this separately supplied bundle. The public code does not include raw-training-data preprocessing or summary generation. [Input contract](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/docs/input-files.md#1-training-summary-bundle).
- Illumina states that the open-source release does not include the Billion Cell Atlas and describes access to the larger reference resource through a consortium/partnership model. The repository likewise says that the bundle and other supplied data are access-controlled and governed separately from the source-code license. [Illumina release post](https://www.illumina.com/science/genomics-research/articles/introducing-the-cellularai-algorithm--predicting-single-cell-res.html) and [repository license note](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/README.md#license).
- The only GitHub release at assessment time is the public `vcc2025` **evaluation harness** bundle, not a trained CellularAI model bundle. It contains staged controls, targets, cached reference-side statistics, and score anchors. [Release asset description](https://github.com/Illumina/CellularAI/releases/tag/vcc2025-harness-v1).

## Prediction interface

### Required inputs

A full run consumes:

- the access-controlled training summary catalog and its checksummed Parquet/NPZ payloads;
- a `gene_names.csv` whose `gene_name` order defines the output feature axis;
- a `pert_counts.csv` with a unique `target_gene` column and at least three non-control perturbations;
- one control-cell `.h5ad` per context, with cells by genes in `X`, the exact gene axis, and finite non-negative integer counts;
- a task YAML defining contexts, calibration values, exclusions, the control label, and optionally the number of cells per perturbation and a synthesis seed.

The full validation rules are in the upstream [input-file specification](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/docs/input-files.md#2-prediction-task-inputs) and [task schema](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/docs/configuration.md#task-yaml).

### Inference workflow

For each new context, CellularAI:

1. aligns and centers precomputed perturbation effects and signed evidence;
2. pools reference summaries with random-effects, uncertainty, knockdown, and context-similarity weights;
3. selects response genes and plans context-specific effect sizes;
4. fits a control-conditioned low-rank residual correction from the supplied summaries;
5. designs perturbation-specific integer count totals; and
6. synthesizes a fixed number of single cells per perturbation from the new context's real control cells.

The public implementation describes this as a statistical meta-analysis and synthesis procedure rather than a large pretrained neural network. The numerical details are in the upstream [method guide](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/docs/method.md).

### Outputs

The final `prediction.h5ad` contains a sparse float32 matrix whose values are exact, non-negative integer counts. Genes retain the task order; `obs['context']` records context and `obs['target_gene']` records perturbation. The default is 400 cells for every perturbation and context. A separate `gates.json` records whether axis, count, convergence, coverage, provenance, and numerical checks passed. Per-context pooled-effect NPZ and predicted-cell H5AD files are also retained. [Output contract and gates](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/docs/outputs.md).

## Evaluation evidence currently available

### Release post

Illumina's 2026-11-19 post reports evaluation on held-out H1, K562, and HEK293 contexts, with each evaluated context excluded from the reference library. It claims roughly twice the performance of a mean-response baseline and shows ablations over 5 versus 50 reference cell lines. However, the figure labels the y-axis only as performance relative to CellularAI; it does not define a reproducible representation–metric construction. The post also says that challenge-final performance metrics were not yet available at publication. [Illumina release post](https://www.illumina.com/science/genomics-research/articles/introducing-the-cellularai-algorithm--predicting-single-cell-res.html).

This supports the model's scope and high-level evaluation design, but not an Atlas atomic protocol for the headline result.

### Public `vcc2025` harness

The repository publishes a precise, method-independent evaluation harness derived from the Virtual Cell Challenge 2025 H1 hESC CRISPRi data. It expects 400 predicted cells for each of 255 perturbations across 18,080 genes and reports six raw metrics:

- profile discrimination (`pds`);
- noise-aware normalized expression-profile squared error (`expr_mse`);
- significant-response direction agreement (`fid`);
- response-budget reach at directional purity at least 0.9 (`reach`);
- Jaccard overlap of significant-gene sets (`jac`); and
- normalized absolute log-fold-change error (`nmae`).

It also anchor-scales metrics between a mean-response baseline and a split-half replicate reference, then averages finite scaled values into an overall score. [Evaluation specification](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/docs/evaluation.md).

The harness is strong code and documentation evidence for evaluation *software*, but the repository does not include a CellularAI `scores.json` result that would connect those exact protocols to a reported CellularAI result. It should not be treated as proof that the release post's “2X” headline was calculated with these six metrics.

## Publication status

No CellularAI manuscript is linked from the repository or release post as of the assessment date. The Illumina post explicitly announces a fuller manuscript for early 2027. The repository instead cites three perturbation-data papers and the Virtual Cell Challenge paper as background/data sources; none is a CellularAI method paper. [Release post](https://www.illumina.com/science/genomics-research/articles/introducing-the-cellularai-algorithm--predicting-single-cell-res.html) and [repository references](https://github.com/Illumina/CellularAI/blob/2e98d50459c14a1d81c557751d335ee4df1f19d3/README.md#references).

## Fit with the current Atlas

The Atlas now permits an explicit `model_release` publication role for a public first-party release backed by versioned software or documentation but not yet by a scholarly paper with curatable evaluation protocols. Its public catalogue can also represent a `webpage` item without a DOI. CellularAI therefore fits as a searchable source without being mislabelled as a paper.

The distinction remains important because the Atlas matrix is reserved for evidence-backed, reproducibly described evaluation protocols. The release post does not define the headline metric, while the repository's exact harness documentation is not paired with a reported CellularAI result. The CellularAI release record consequently has no protocols, contexts, or matrix cells; validators enforce that boundary.

The existing [`content/software.json`](../content/software.json) is also not a natural home for the model itself: its entries are evaluation libraries, perturbation-analysis libraries, and benchmark frameworks. The `vcc2025` harness could qualify as evaluation software, but that is a distinct catalogue decision from adding CellularAI as a model.

## Recommended integration plan

### Implemented now

1. The official Illumina blog is registered as a `webpage` work and exposed as a searchable **Model release** source.
2. The record pins upstream version 0.1.0 and commit `2e98d504…`, rather than citing mutable `main`, and records the Apache-2.0 code license and access-controlled summary-bundle limitation.
3. The record is deliberately metric-free. Schema validation prevents a `model_release` from acquiring protocols, contexts, or reporting pipelines before it is promoted.
4. A monthly publication check watches the official blog, repository/releases, and scholarly indexes for the first public manuscript or official CellularAI score artifact.
5. The `vcc2025` scorer may still be catalogued separately as an **Evaluation harness** if the software catalogue is expanded to include source-specific harnesses.

### When the manuscript or official score report appears

1. Create the normal public work-registry and `model_paper` record.
2. Reconcile the paper's claimed algorithm with the streamlined 0.1.0 code; the release post says the open-source version was simplified after the challenge.
3. Curate the H1, K562, HEK293, and/or challenge contexts only where the source provides exact dataset identity, split/exclusion rules, prediction representation, feature selection, metric formulas, and aggregation.
4. Link exact code evidence to immutable commits and preserve the summary-bundle/data-license distinction.
5. Record any mismatch between manuscript results, challenge implementation, public 0.1.0 implementation, and public harness formulas rather than assuming equivalence.

## Execution-integration blocker

A benchmark adapter could translate ordinary count-based AnnData inputs and consume CellularAI's `prediction.h5ad` directly. The blocking prerequisite is not an adapter but a licensed, compatible training summary bundle. Because the public repository excludes both that bundle and the preprocessing needed to create it, the Atlas project cannot currently reproduce the released real-data predictor from public artifacts alone. The synthetic example can validate wiring and file contracts, not biological accuracy.
