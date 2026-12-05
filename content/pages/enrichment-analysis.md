# Enrichment analysis

Enrichment analysis transforms gene-level measurements or statistics into scores for predefined biological programs, such as pathways, transcription-factor regulons, or other gene sets. In an evaluation protocol, this creates an interpretable feature space in which predicted and observed responses can be compared. Enrichment can be computed from single-cell profiles, pseudobulk profiles, or differential-expression statistics; the chosen input level changes the meaning and statistical behavior of the resulting scores.

## What is represented

The output is commonly a vector of enrichment or activity scores for each condition, although cell-level methods can instead produce a distribution of scores across cells. Evaluation should therefore state both the input used to calculate enrichment and whether the resulting biological-program scores are retained per cell, summarized across the population, ranked, or thresholded into selected sets. The compatible metric family depends on that resulting object rather than on the enrichment method alone.

Lee and Ryu average the control-relative expression changes of measured genes in each immune program. They then correlate observed and predicted program shifts across held-out perturbations within each eligible dataset arm or PBMC lineage. This measures whether the model distinguishes stronger from weaker program responses across perturbations [@leeImmuneVirtualCells2026].

## Practical considerations

Enrichment-based evaluation can aggregate weak but coordinated expression changes and can make evaluation more biologically interpretable. It also inherits the limitations of its gene-set source and scoring method. Curated resources are incomplete, biased toward well-studied genes and pathways, and may not describe the relevant cell type or perturbation context. Overlapping or hierarchically related gene sets can cause apparently distinct scores to reflect nearly the same genes.

Protocols should therefore report the gene-set collection and version, the enrichment algorithm, its input scale, any gene filtering or ranking, the directionality of the scores, and how redundant programs are handled. Score normalization also matters when predicted and observed responses differ in scale or when scores are compared across conditions. See [Embedding](#/framework/embedding), [Differential-expression metrics](#/framework/differential-expression-metrics), and the accompanying taxonomy discussion [@schaferTowardsPrincipledEvaluation2026].
