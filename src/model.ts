import type {
  Dataset, MatrixCell, Paper, Protocol, ProtocolContext, PublicationRole,
  ReportingTier, WideProtocol,
} from './types'

export const MIN_DATASET_PAPERS = 10
export const DEFAULT_REPORTING_TIER: ReportingTier = 'main_and_supplementary'

export type VisiblePublicationRole = Exclude<PublicationRole, 'model_release'>

export const ROLE_LABELS: Record<PublicationRole, string> = {
  benchmark_paper: 'Benchmark Papers',
  model_paper: 'Model Papers',
  model_release: 'Model Releases',
  competition: 'Competitions',
}
export const ROLE_ORDER: PublicationRole[] = [
  'benchmark_paper', 'model_paper', 'model_release', 'competition',
]
export const VISIBLE_ROLE_ORDER: VisiblePublicationRole[] = [
  'benchmark_paper', 'model_paper', 'competition',
]

export function visiblePublicationRole(role: PublicationRole): VisiblePublicationRole {
  return role === 'model_release' ? 'model_paper' : role
}
export const METRIC_FAMILY_ORDER = [
  'Expression centroid', 'Marginal distribution', 'Joint distribution',
  'Differential expression', 'Cell composition', 'Other',
]
export const TARGET_CONTEXT_ORDER = [
  'no_target_context_data', 'controls_only', 'perturbation_responses_available',
] as const
export const REPRESENTATION_BAND_ORDER = [
  'population', 'space', 'referencePopulation', 'featureSet', 'size', 'targetPolicy', 'weighting',
] as const satisfies ReadonlyArray<keyof WideProtocol>
export const POPULATION_REPRESENTATION_ORDER = [
  'PBULK', 'DE', 'SC', 'COMP', 'MASS', 'VAR',
] as const
export const BAND_VALUE_ORDER: Partial<Record<keyof WideProtocol, readonly string[]>> = {
  population: POPULATION_REPRESENTATION_ORDER,
  space: ['GEX', 'PCA', 'NLE', 'BIO', 'OTHER', 'NR'],
  referencePopulation: ['None', 'Control', 'Training Perturbations', 'Additive Single Perturbations', 'Other'],
  featureSet: ['All', 'HVG', 'HEG', 'DEG', 'Curated', 'Other'],
  size: ['N/A', '1-50', '51-250', '251-1000', '>1000', 'truth-set-sized', 'variable'],
  targetPolicy: ['ordinary', 'exclude_own_target', 'exclude_all_panel_targets', 'force_include_target', 'not_applicable'],
  weighting: ['uniform', 'weighted'],
  deObject: ['N/A', 'DEG set', 'DEG direction', 'DE ranking', 'DE score', 'Pending evidence review'],
}
export const METRIC_BAND_ORDER = [
  'deObject', 'metric',
] as const satisfies ReadonlyArray<keyof WideProtocol>
export const MATRIX_BAND_ORDER = [
  ...REPRESENTATION_BAND_ORDER, ...METRIC_BAND_ORDER,
] as const
export type MatrixBandKey = (typeof MATRIX_BAND_ORDER)[number]
export const METRIC_GROUPED_BAND_ORDER: readonly MatrixBandKey[] = [
  'population', 'metric', 'space', 'referencePopulation', 'featureSet',
  'size', 'targetPolicy', 'weighting', 'deObject',
]
export type ColumnGrouping = 'metric-grouped' | 'representation-first'
export const DEFAULT_COLUMN_GROUPING: ColumnGrouping = 'metric-grouped'

export function bandOrderForGrouping(grouping: ColumnGrouping): readonly MatrixBandKey[] {
  return grouping === 'metric-grouped' ? METRIC_GROUPED_BAND_ORDER : MATRIX_BAND_ORDER
}

export function splitIds(value: string): string[] {
  return value ? value.split(';').map((item) => item.trim()).filter(Boolean) : []
}

export function formatToken(value = ''): string {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

const ITEM_TYPE_LABELS: Record<string, string> = {
  journalArticle: 'Journal article',
  conferencePaper: 'Conference paper',
  preprint: 'Preprint',
  webpage: 'Webpage',
}

export function itemTypeLabel(value = ''): string {
  if (!value) return 'Not recorded'
  if (ITEM_TYPE_LABELS[value]) return ITEM_TYPE_LABELS[value]
  const spaced = value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replaceAll('_', ' ')
    .trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase()
}

const COVERAGE_TERM_CASE: Record<string, string> = {
  auprc: 'AUPRC',
  auroc: 'AUROC',
  de: 'DE',
  deg: 'DEG',
  gears: 'GEARS',
  hvg: 'HVG',
  k562: 'K562',
  lfc: 'LFC',
  mae: 'MAE',
  mmd: 'MMD',
  mse: 'MSE',
  nadig: 'Nadig',
  norman: 'Norman',
  pearson: 'Pearson',
  pereggrn: 'PEREGGRN',
  perturbqa: 'PerturbQA',
  replogle: 'Replogle',
  rmse: 'RMSE',
  sciplex: 'SciPlex',
}

export function formatCoverageNote(value = ''): string {
  const spaced = value
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .replace(
      /\bexcluding ablations runtime biological interpretation inverse design and unrelated generation\b/gi,
      'excluding ablations, runtime, biological interpretation, inverse design, and unrelated generation',
    )
    .replace(
      /\bexcluding ablations runtime support stratification and biological interpretation\b/gi,
      'excluding ablations, runtime, support stratification, and biological interpretation',
    )
    .replace(
      /\bexcluding representation benchmarks ablations and compute\b/gi,
      'excluding representation benchmarks, ablations, and compute',
    )
    .replace(/\b([a-z0-9]+)\b/g, (word) => COVERAGE_TERM_CASE[word] ?? word)
    .trim()
  if (!spaced) return ''
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

const DISPLAY_TOKENS: Record<string, string> = {
  auc: 'AUC', auprc: 'AUPRC', auroc: 'AUROC', benjamini: 'Benjamini', bio: 'BIO',
  de: 'DE', deg: 'DEG', deseq2: 'DESeq2', elbo: 'ELBO', euclidean: 'Euclidean',
  f1: 'F1', fdr: 'FDR', fm: 'FM', frechet: 'Fréchet', frobenius: 'Frobenius',
  gaussian: 'Gaussian', gex: 'GEX', gsea: 'GSEA', heg: 'HEG', hochberg: 'Hochberg',
  hvg: 'HVG', k: 'K', kl: 'KL', l1: 'L1', l2: 'L2', mae: 'MAE', mann: 'Mann',
  manhattan: 'Manhattan', mmd: 'MMD', mse: 'MSE', n: 'N', nle: 'NLE', nll: 'NLL',
  pbulk: 'PBULK', pca: 'PCA', pearson: 'Pearson', pr: 'PR', r2: 'R²', rand: 'Rand',
  rbf: 'RBF', rbo: 'RBO', rmse: 'RMSE', sc: 'SC', sinkhorn: 'Sinkhorn',
  spearman: 'Spearman', top1: 'Top-1', top5: 'Top-5', top10: 'Top-10',
  topk: 'Top-K', var: 'VAR', wasserstein: 'Wasserstein', whitney: 'Whitney',
}

const DISPLAY_LABELS: Record<string, string> = {
  'adjusted-p-value': 'Adjusted p-value',
  'adjusted-rand-index': 'Adjusted Rand index',
  'benjamini-hochberg': 'Benjamini–Hochberg',
  biased_multibandwidth_rbf_mmd_squared: 'Biased multi-bandwidth RBF MMD²',
  biased_singlebandwidth_rbf_mmd: 'Biased single-bandwidth RBF MMD',
  'classifier-two-sample-error': 'Classifier two-sample error',
  'clipped-r2': 'R² (clipped at 0)',
  'concordance-correlation': 'Concordance correlation coefficient',
  'control-scaled-squared-error': 'Control-scaled squared error',
  'correlation-matrix-l1': 'Correlation-matrix L1 distance',
  'cross-perturbation-effect-size-agreement': 'Effect-size agreement across perturbations',
  'de-set-overlap-accuracy': 'DE-set overlap accuracy',
  'deg-set-overlap': 'DEG-set overlap',
  'deg-set-precision': 'DEG-set precision',
  'direction-reach-at-90-percent-purity': 'Direction reach at 90% purity',
  'earth-movers-distance': "Earth mover's distance",
  'effect-size-only': 'Effect size only',
  'entropy-regularized-wasserstein': 'Entropy-regularized Wasserstein',
  'exact-wasserstein-2': 'Exact Wasserstein-2',
  'frechet-distance': 'Fréchet distance',
  'knn-manifold-precision': 'Generative manifold precision',
  'knn-manifold-recall': 'Generative manifold recall',
  'two-sample-1nn-accuracy': 'Two-sample 1-NN accuracy',
  'reported-correlation-unspecified': 'Correlation (definition unresolved)',
  'log-likelihood': 'Importance-weighted ELBO',
  'mann-whitney-u': 'Mann–Whitney U',
  'marginal-nll': 'Per-gene marginal NLL',
  'mean-marginal-wasserstein-1': 'Mean marginal Wasserstein-1',
  mean_marginal_biased_singlebandwidth_rbf_mmd_squared: 'Mean marginal biased single-bandwidth RBF MMD²',
  'mean-rowwise-rmse': 'Mean row-wise RMSE',
  'mmd-rbf': 'MMD (Gaussian/RBF)',
  'normalized-frobenius-error': 'Normalized Frobenius error',
  normalized_frobenius_error: 'Normalized Frobenius error',
  'neighborhood-agreement-rbo': 'Neighborhood agreement (RBO)',
  'p-value': 'p-value',
  perturbation_discrimination_score: 'Perturbation Discrimination Score',
  'pr-auc-trapezoidal': 'PR-AUC (trapezoidal)',
  pr_auc_trapezoidal: 'PR-AUC (trapezoidal)',
  'r2-clipped-at-zero': 'R² (clipped at 0)',
  'recall-at-fdr': 'Recall at empirical FDR',
  'recall-at-k': 'Recall@K',
  'relative-error-within-5-percent': 'Within 5% relative error',
  'retrieval-rank-cosine': 'Identity-retrieval rank (cosine)',
  'retrieval-rank-energy': 'Identity-retrieval rank (energy distance)',
  'retrieval-rank-rmse': 'Identity-retrieval rank (RMSE)',
  'retrieval-rank-topk-recall': 'Identity-retrieval rank (Top-K overlap)',
  retrieval_median_rank: 'Retrieval median rank',
  retrieval_reciprocal_rank: 'Retrieval reciprocal rank (MRR)',
  'retrieval-top1-MAE': 'Top-1 identity retrieval (MAE)',
  'sampling-corrected-panel-MSE-ratio': 'Sampling-corrected panel MSE ratio',
  'set-overlap-at-truth-size': 'Set overlap at truth-set size',
  'similarity-matrix-frobenius': 'Similarity-matrix Frobenius distance',
  'sinkhorn-wasserstein-2': 'Sinkhorn Wasserstein-2',
  'sliced-wasserstein-1': 'Sliced Wasserstein-1',
  'source-cell-retrieval-rank-MSE': 'Source-cell retrieval rank (MSE)',
  'squared-pearson': 'Squared Pearson correlation',
  'squared-error': 'MSE',
  sum_marginal_wasserstein_1: 'Sum marginal Wasserstein-1',
  'symmetric-gaussian-kl': 'Symmetric Gaussian KL',
  't-test': 't-test',
  't-test-distance': 't-test distance',
  't-test-overestim-var': 't-test (overestim. var.)',
  'three-class-down-f1': 'Three-class F1: down',
  'three-class-down-precision': 'Three-class precision: down',
  'three-class-down-recall': 'Three-class recall: down',
  'three-class-not-de-f1': 'Three-class F1: not DE',
  'three-class-not-de-precision': 'Three-class precision: not DE',
  'three-class-not-de-recall': 'Three-class recall: not DE',
  'three-class-up-f1': 'Three-class F1: up',
  'three-class-up-precision': 'Three-class precision: up',
  'three-class-up-recall': 'Three-class recall: up',
  'top-prefix-overlap-AUC': 'Top-prefix overlap AUC',
  'topk-overlap': 'Top-K set overlap',
  'topk-precision': 'Precision@K',
  topk_retrieval_accuracy: 'Top-K retrieval accuracy',
  'transposed-retrieval-median-rank-MSE': 'Prediction-query median rank (MSE)',
  'transposed-retrieval-median-rank-cosine': 'Prediction-query median rank (cosine)',
  'transposed-retrieval-rank-cosine': 'Prediction-query retrieval rank (cosine)',
  'transposed-retrieval-rank-MAE': 'Prediction-query retrieval rank (MAE)',
  'transposed-retrieval-rank-MSE': 'Prediction-query retrieval rank (MSE)',
  'transposed-retrieval-rank-pearson': 'Prediction-query retrieval rank (Pearson)',
  'transposed-retrieval-rank-unspecified': 'Prediction-query retrieval rank (distance unspecified)',
  'transposed-retrieval-reciprocal-rank-cosine': 'Prediction-query reciprocal rank (cosine)',
  'transposed-retrieval-top1-cosine': 'Prediction-query Top-1 accuracy (cosine)',
  'transposed-retrieval-top10-cosine': 'Prediction-query Top-10 accuracy (cosine)',
  'transposed-retrieval-top5-MSE': 'Prediction-query Top-5 accuracy (MSE)',
  'transposed-retrieval-top5-cosine': 'Prediction-query Top-5 accuracy (cosine)',
  'truth-topk-predicted-rank': 'Predicted rank of observed Top-K',
  unbiased_multibandwidth_rbf_mmd_squared: 'Unbiased multi-bandwidth RBF MMD²',
  unbiased_singlebandwidth_rbf_mmd_squared: 'Unbiased single-bandwidth RBF MMD²',
  'wasserstein-1': 'Wasserstein-1',
  'wasserstein-2': 'Wasserstein-2',
  wasserstein_2: 'Wasserstein-2',
  'weighted-program-proportion-L1': 'Weighted program-proportion L1',
  'wilcoxon-mann-whitney': 'Wilcoxon–Mann–Whitney',
  'wilcoxon-rank-sum': 'Wilcoxon rank-sum',
  'z-score-features': 'Z-score features',
}

const NORMALIZED_DISPLAY_LABELS = new Map(
  Object.entries(DISPLAY_LABELS).map(([key, labelValue]) => [
    key.toLowerCase().replaceAll('_', '-'),
    labelValue,
  ]),
)

const METRIC_DESCRIPTIONS: Record<string, string> = {
  auprc: 'Area under the precision–recall curve. Groups average precision (step-function area), trapezoidal PR-AUC, and unpinned AUPRC under one heading; open a filled cell for the exact estimator and evidence.',
  'clipped-r2': 'Standard R² with every negative value replaced by zero. This can create ties among poorly performing predictions. Open a filled cell for the exact aggregation and evidence.',
  'direction-concordance': 'Agreement (or disagreement) in up- versus down-regulation sign between predicted and observed responses. Open a filled cell to verify polarity (higher-is-better agreement vs. lower-is-better opposite-direction fraction) and evidence.',
  'energy-distance': 'Distance-based two-sample discrepancy between predicted and observed cell distributions. Open a filled cell for feature space, implementation details, and evidence.',
  'explained-variance': 'Explained-variance score; unlike R², it does not penalize a constant prediction offset. Open a filled cell for the exact aggregation and evidence.',
  'log-likelihood': 'Importance-weighted evidence lower bound (IWELBO) over held-out cells. Higher is better; open a filled cell for the exact generative likelihood.',
  'marginal-nll': 'Mean negative log density of observed log-expression values under independently predicted per-gene distributions. The current protocols use histograms, truncated Gaussians, or zero-inflated truncated Gaussians—not Poisson or negative-binomial count likelihoods.',
  'normalized-frobenius-error': 'Relative error for an entire response matrix: the Frobenius norm of prediction minus observation, divided by the Frobenius norm of the observation. Lower is better; 0 is perfect and 1 matches predicting no response.',
  'recall-at-k': 'Fraction of the observed truth set recovered among the top K predictions. Its truth-set denominator can differ from K.',
  r2: 'Standard coefficient of determination; may be negative. Open a filled cell for the exact aggregation and evidence.',
  'sinkhorn-distance': 'Biased (or unpinned-debiasing) entropy-regularized optimal transport cost between cell distributions. Unlike Sinkhorn divergence, its self-distance is positive for nonzero regularization; open a filled cell for ground cost, regularization, and evidence.',
  'sinkhorn-divergence': 'Debiased entropic optimal transport divergence between cell distributions (zero when the distributions coincide). Open a filled cell for ground cost, regularization, and evidence.',
  'squared-error': 'Metrics in this family produce the same model ranking as squared error when their stated normalization and evaluation set are fixed. Open a filled cell for the exact reported metric and formula.',
  'topk-overlap': 'Intersection of independently selected observed and predicted top-K sets. It is usually divided by K; fixed-K counts differ only by a constant scale. The construction is symmetric and equals both precision and recall when both sets contain exactly K items.',
  'topk-precision': 'Fraction of the predicted top-K or effective predicted prefix that belongs to the observed truth set.',
  'transposed-retrieval-rank-MSE': 'Prediction-query retrieval ranking using squared-error / Euclidean distance: tests whether each predicted perturbation is closer to its matching observed perturbation than to other observed perturbations. Open a filled cell for exact rank vs. accuracy formula and evidence.',
}

export function displayToken(value = ''): string {
  const direct = DISPLAY_LABELS[value] ?? NORMALIZED_DISPLAY_LABELS.get(value.toLowerCase().replaceAll('_', '-'))
  if (direct) return direct
  return value
    .replaceAll('_', ' ')
    .replaceAll('-', ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((token, index) => DISPLAY_TOKENS[token.toLowerCase()]
      ?? (index === 0 ? token.charAt(0).toUpperCase() + token.slice(1) : token.toLowerCase()))
    .join(' ')
}

export type DisplayLabelMode = 'compact' | 'expanded'

export type ProtocolDisplayField =
  | 'population'
  | 'space'
  | 'expressionScale'
  | 'inputReferencePopulation'
  | 'centering'
  | 'referencePopulation'
  | 'referenceMatchingPolicy'
  | 'referenceMatchingFactor'
  | 'referencePairing'
  | 'referenceSampling'
  | 'featureSet'
  | 'featureRanking'
  | 'targetPolicy'
  | 'targetExclusionStage'
  | 'targetPolicyBackfill'
  | 'weighting'
  | 'metricFamily'
  | 'comparisonAxis'
  | 'crossPerturbation'
  | 'discriminationDistanceMetric'
  | 'discriminationCandidatePool'
  | 'discriminationTieHandling'
  | 'discriminationRankDenominator'
  | 'codeReview'
  | 'discrepancyKind'
  | 'discrepancyRankingImpact'
  | 'weightSource'
  | 'deObject'
  | 'size'

type DisplayLabel = Readonly<{ compact: string; expanded: string }>
type FieldLabels = Readonly<Record<string, DisplayLabel>>

const label = (compact: string, expanded = compact): DisplayLabel => ({ compact, expanded })

/**
 * Reader-facing vocabulary for controlled protocol values. Database values are
 * deliberately left untouched; field context determines the wording shown to
 * readers (for example, `other` is not the same label in every field).
 */
export const PROTOCOL_DISPLAY_LABELS: Readonly<Record<ProtocolDisplayField, FieldLabels>> = {
  population: {
    PBULK: label('PBULK', 'Pseudobulk (PBULK)'),
    SC: label('SC', 'Single-cell (SC)'),
    DE: label('DE', 'Differential expression (DE)'),
    COMP: label('COMP', 'Cell composition (COMP)'),
    MASS: label('MASS', 'Population abundance (MASS)'),
    VAR: label('VAR', 'Feature-wise variance (VAR)'),
  },
  space: {
    GEX: label('GEX', 'Gene expression (GEX)'),
    PCA: label('PCA', 'Principal-component space (PCA)'),
    NLE: label('NLE', 'Nonlinear embedding (NLE)'),
    FM: label('FM', 'Foundation-model embedding (FM)'),
    BIO: label('BIO', 'Biologically derived features (BIO)'),
    OTHER: label('Other', 'Other feature space'),
    NR: label('N/A', 'Not applicable'),
  },
  expressionScale: {
    counts: label('Counts', 'Raw counts'),
    linear_normalized_expression: label('Linear norm.', 'Linear normalized expression'),
    log_expression: label('Log-expr.', 'Log-transformed expression'),
    standardized_expression: label('Standardized', 'Standardized expression (z-scored)'),
    not_applicable: label('N/A', 'Not applicable (non-expression)'),
    other: label('Other', 'Other expression scale'),
    unknown: label('Unknown', 'Unknown expression scale'),
  },
  inputReferencePopulation: {
    none: label('Uncentered', 'Uncentered input'),
    control: label('Control-referenced', 'Already referenced to control'),
    training_perturbations: label('Train-pert.-referenced', 'Already referenced to training perturbations'),
    additive_single_perturbations: label('Additive-singles-referenced', 'Already referenced to additive single perturbations'),
    other: label('Other reference', 'Already referenced to another baseline'),
    unknown: label('Reference unknown', 'Input reference state unknown'),
  },
  centering: {
    uncentered: label('Uncentered'),
    'control-centered': label('Control-centered'),
    'pert-centered': label('Perturbation-centered'),
    other: label('Other', 'Other centering'),
  },
  referencePopulation: {
    none: label('No reference'),
    None: label('No reference'),
    control: label('Control', 'Control population'),
    Control: label('Control', 'Control population'),
    training_perturbations: label('Training perturbations'),
    'Training Perturbations': label('Training perturbations'),
    additive_single_perturbations: label('Additive singles', 'Additive single perturbations'),
    'Additive Single Perturbations': label('Additive singles', 'Additive single perturbations'),
    other: label('Other', 'Other reference'),
    Other: label('Other', 'Other reference'),
  },
  referenceMatchingPolicy: {
    matched: label('Matched'),
    no_matching: label('No matching', 'Explicitly unmatched'),
    unspecified: label('Matching unspecified'),
  },
  referenceMatchingFactor: {
    batch: label('Batch'),
    plate: label('Plate'),
    replicate: label('Replicate'),
    cell_line: label('Cell line'),
    cell_type: label('Cell type'),
    donor: label('Donor'),
    timepoint: label('Timepoint'),
    cell_level: label('Cell-level'),
    other: label('Other'),
  },
  referencePairing: {
    shared_observed: label('Shared observed', 'Shared observed reference'),
    split_observed: label('Split observed', 'Disjoint split observed references'),
    separate_predicted: label('Separate predicted', 'Separate observed and predicted references'),
    observed_only: label('Observed only', 'Reference applied on observed side only'),
    unspecified: label('Pairing unspecified'),
  },
  referenceSampling: {
    fixed_count: label('Fixed count'),
    sampled_unspecified: label('Subsampled (size N/R)', 'Subsampled (exact count unreported)'),
  },
  featureSet: {
    All: label('All', 'All features'),
    DEG: label('DEG', 'Differentially expressed genes (DEGs)'),
    HVG: label('HVG', 'Highly variable genes (HVGs)'),
    HEG: label('HEG', 'Highly expressed genes (HEGs)'),
    Curated: label('Curated', 'Curated feature set'),
    Other: label('Other', 'Other feature set'),
  },
  featureRanking: {
    effect: label('Effect size'),
    significance: label('Statistical significance'),
    other: label('Other', 'Other feature ranking'),
    '': label('N/A', 'Not applicable'),
  },
  targetPolicy: {
    ordinary: label('Ordinary', 'Target treated as an ordinary feature'),
    exclude_own_target: label('Own target excluded'),
    exclude_all_panel_targets: label('All panel targets excluded'),
    force_include_target: label('Target forced in'),
    not_applicable: label('N/A', 'No gene target applies'),
    unspecified: label('Unspecified'),
  },
  targetExclusionStage: {
    before_feature_selection: label('Before feature selection', 'Excluded before feature selection'),
    after_feature_selection: label('After feature selection', 'Excluded after feature selection'),
    not_applicable: label('N/A', 'No subset selection applies'),
    unknown: label('Unknown', 'Exclusion stage unknown'),
  },
  targetPolicyBackfill: {
    yes: label('Backfilled', 'Backfilled to preserve K'),
    no: label('No backfill', 'No backfill (panel shrinks)'),
    not_applicable: label('N/A', 'No fixed-K panel'),
    unknown: label('Unknown', 'Backfill unknown'),
  },
  weighting: {
    uniform: label('Uniform'),
    Uniform: label('Uniform'),
    continuous: label('Weighted', 'Continuously weighted'),
    weighted: label('Weighted'),
    Weighted: label('Weighted'),
  },
  metricFamily: {
    centroid: label('Expression centroid'),
    'Expression centroid': label('Expression centroid'),
    composition: label('Cell composition'),
    'Cell composition': label('Cell composition'),
    differential_expression: label('Differential expression'),
    'Differential expression': label('Differential expression'),
    joint_distribution: label('Joint distribution'),
    'Joint distribution': label('Joint distribution'),
    marginal_distribution: label('Marginal distribution'),
    'Marginal distribution': label('Marginal distribution'),
    abundance: label('Population abundance'),
    'Population abundance': label('Population abundance'),
    Other: label('Other evaluated object'),
  },
  comparisonAxis: {
    across_features_per_condition: label(
      'Across features (per condition)',
      'Per-condition · Across features per condition',
    ),
    across_cells_and_features_per_condition: label(
      'Across cells & features (per condition)',
      'Per-condition · Across cells and features per condition',
    ),
    across_features_per_cell: label(
      'Across features (per cell)',
      'Per-condition · Across features per cell',
    ),
    unresolved: label(
      'Unresolved',
      'Per-condition · Comparison axis unresolved',
    ),
    across_conditions: label(
      'Across conditions',
      'Cross-condition · Across conditions',
    ),
    across_conditions_per_feature: label(
      'Across conditions (per feature)',
      'Cross-condition · Across conditions per feature',
    ),
    across_conditions_and_features: label(
      'Across conditions & features',
      'Cross-condition · Across conditions and features',
    ),
    other: label(
      'Other cross-condition axis',
      'Cross-condition · Other comparison axis',
    ),
  },
  crossPerturbation: {
    '': label('Per-condition'),
    'Per condition': label('Per-condition'),
    effect_size: label('Effect-size agreement', 'Cross-condition · Effect-size agreement'),
    'Effect Size': label('Effect-size agreement', 'Cross-condition · Effect-size agreement'),
    hit_retrieval: label('Hit retrieval', 'Cross-condition · Hit retrieval'),
    'Hit Retrieval': label('Hit retrieval', 'Cross-condition · Hit retrieval'),
    perturbation_discrimination: label('Perturbation discrimination', 'Cross-condition · Perturbation discrimination'),
    'Perturbation Discrimination': label('Perturbation discrimination', 'Cross-condition · Perturbation discrimination'),
    relational_structure: label('Relational structure', 'Cross-condition · Relational structure'),
    'Relational Structure': label('Relational structure', 'Cross-condition · Relational structure'),
    across_conditions_per_feature: label('Across conditions (per feature)', 'Cross-condition · Across conditions per feature'),
    'Across Conditions Per Feature': label('Across conditions (per feature)', 'Cross-condition · Across conditions per feature'),
    across_conditions_and_features: label('Across conditions & features', 'Cross-condition · Across conditions and features'),
    'Across Conditions And Features': label('Across conditions & features', 'Cross-condition · Across conditions and features'),
    other: label('Other cross-condition', 'Cross-condition · Other comparison axis'),
    Other: label('Other cross-condition', 'Cross-condition · Other comparison axis'),
  },
  discriminationDistanceMetric: {
    l1: label('L1 (Manhattan)'),
    euclidean: label('Euclidean (L2)'),
    mse: label('MSE'),
    rmse: label('RMSE'),
    squared_euclidean: label('Squared Euclidean'),
    cosine: label('Cosine'),
    pearson: label('Pearson'),
    energy: label('Energy distance'),
    mae: label('MAE'),
    topk_recall: label('Top-K DEG recall'),
    unspecified: label('Unspecified'),
  },
  discriminationCandidatePool: {
    held_out_only: label('Held-out only', 'Held-out test perturbations only'),
    held_out_plus_training: label('Held-out + training', 'Held-out plus training perturbations'),
    held_out_plus_controls: label('Held-out + controls', 'Held-out perturbations plus controls'),
    cross_context_pooled: label('Cross-context pooled', 'Pooled across contexts'),
    subsampled: label('Subsampled', 'Randomly subsampled candidate pool'),
    other: label('Other'),
    unspecified: label('Unspecified'),
  },
  discriminationTieHandling: {
    strict: label('Strict (< / >)'),
    inclusive: label('Inclusive (<= / >=)'),
    midrank: label('Midrank (average)'),
    index_order: label('Index order'),
    random_shuffle: label('Random shuffle'),
    other: label('Other'),
    unspecified: label('Unspecified'),
  },
  discriminationRankDenominator: {
    n: label('N'),
    n_minus_1: label('N − 1'),
    not_applicable: label('N/A', 'Not applicable'),
    unspecified: label('Unspecified'),
  },
  codeReview: {
    code_evidence_linked: label('Code evidence linked'),
    code_unavailable: label('Code unavailable'),
    implementation_not_found: label('Implementation not found'),
    no_verifiable_code: label('No verifiable code'),
    pending_review: label('Pending review'),
  },
  discrepancyKind: {
    formula_bug: label('Formula bug', 'Mathematical formula or estimator bug'),
    feature_selection_mismatch: label('Feature-selection mismatch'),
    preprocessing_mismatch: label('Preprocessing mismatch'),
    aggregation_axis_mismatch: label('Aggregation-axis mismatch'),
    target_policy_mismatch: label('Target-gene policy mismatch'),
    reference_mismatch: label('Reference-population mismatch'),
    de_method_mismatch: label('DE method mismatch'),
    other: label('Other discrepancy'),
  },
  discrepancyRankingImpact: {
    changes_rankings: label('May change rankings', 'May change model rankings'),
    rank_preserving: label('Rank-preserving'),
    unknown: label('Ranking impact unknown'),
  },
  weightSource: {
    DE_statistic: label('DE statistic', 'Differential-expression statistic'),
    effect: label('Effect size'),
    effect_size: label('Effect size'),
    inverse_variance: label('Inverse variance'),
    variance_ratio: label('Variance ratio'),
    other: label('Other', 'Other weight source'),
    significance: label('Statistical significance'),
  },
  deObject: {
    'N/A': label('N/A', 'Not applicable'),
    'DE score': label('DE score', 'Differential-expression score'),
    'DE ranking': label('DE ranking', 'Differential-expression ranking'),
    'DEG set': label('DEG set', 'Differentially expressed gene set'),
    'DEG direction': label('DEG direction', 'Differential-expression direction'),
    'Pending evidence review': label('Pending review', 'Pending evidence review'),
  },
  size: {
    'N/A': label('N/A', 'Not applicable'),
    '1-50': label('1–50'),
    '51-250': label('51–250'),
    '251-1000': label('251–1,000'),
    '>1000': label('>1,000'),
    'truth-set-sized': label('Truth-set size', 'Observed truth-set size'),
    variable: label('Variable'),
  },
}

export function hasProtocolDisplayLabel(field: ProtocolDisplayField, value: string): boolean {
  return Object.hasOwn(PROTOCOL_DISPLAY_LABELS[field], value)
}

export function protocolValueLabel(
  field: ProtocolDisplayField,
  value: string,
  mode: DisplayLabelMode = 'expanded',
): string {
  if (value === 'not_specified') return 'Not specified'
  const controlled = PROTOCOL_DISPLAY_LABELS[field][value]
  if (controlled) return controlled[mode]
  if (value === 'unknown') return 'Unknown'
  return displayToken(value)
}

export function bandValueLabel(field: keyof WideProtocol, value: string): string {
  if (field === 'metric') return displayToken(value)
  if (field === 'referencePopulation') return protocolValueLabel('referencePopulation', value, 'compact')
  if (field === 'metricFamily') return protocolValueLabel('metricFamily', value, 'compact')
  if (field === 'deObject') return protocolValueLabel('deObject', value, 'compact')
  if (field === 'crossPerturbation') return protocolValueLabel('crossPerturbation', value, 'compact')
  if (field === 'targetPolicy') return protocolValueLabel('targetPolicy', value, 'compact')
  if (field === 'population' || field === 'space' || field === 'featureSet' || field === 'size' || field === 'weighting') {
    return protocolValueLabel(field, value, 'compact')
  }
  return displayToken(value)
}

export function bandValueExpandedLabel(field: keyof WideProtocol, value: string): string {
  if (field === 'metric') return displayToken(value)
  if (field === 'referencePopulation') return protocolValueLabel('referencePopulation', value)
  if (field === 'metricFamily') return protocolValueLabel('metricFamily', value)
  if (field === 'deObject') return protocolValueLabel('deObject', value)
  if (field === 'crossPerturbation') return protocolValueLabel('crossPerturbation', value)
  if (field === 'targetPolicy') return protocolValueLabel('targetPolicy', value)
  if (field === 'population' || field === 'space' || field === 'featureSet' || field === 'size' || field === 'weighting') {
    return protocolValueLabel(field, value)
  }
  return displayToken(value)
}

const OBJECT_DESCRIPTIONS: Record<string, string> = {
  'Expression centroid': 'Compares one aggregate expression vector for each perturbation condition.',
  'Marginal distribution': 'Compares each gene or feature distribution separately across cells.',
  'Joint distribution': 'Compares multivariate cell-state distributions while retaining dependencies between features.',
  'Differential expression': 'Compares differential-expression scores, rankings, sets, or directions.',
  'Cell composition': 'Compares proportions of cell types or states; documented exceptions may temporarily encode unconstrained population abundance here.',
}

const REPRESENTATION_DESCRIPTIONS: Record<string, string> = {
  PBULK: 'One pseudobulk or centroid vector represents each perturbation condition.',
  SC: 'The evaluation retains the collection of individual cells for each condition.',
  DE: 'The evaluated representation consists of differential-expression results.',
  COMP: 'The evaluated representation consists of cell-type or cell-state proportions; documented exceptions may temporarily encode unconstrained population abundance here.',
  VAR: 'One per-feature variance vector represents each perturbation condition.',
}

export function bandValueDescription(field: keyof WideProtocol, value: string): string {
  if (field === 'metricFamily') return OBJECT_DESCRIPTIONS[value] ?? 'Evaluated biological or statistical object.'
  if (field === 'metric') {
    return METRIC_DESCRIPTIONS[value]
      ?? `${bandValueLabel(field, value)} groups related metric implementations in the matrix. Open a filled cell for the exact formula and supporting evidence.`
  }
  if (field === 'population') return REPRESENTATION_DESCRIPTIONS[value] ?? 'Population-level object supplied to the metric.'
  if (field === 'deObject') return ({
    'N/A': 'This column does not evaluate a differential-expression object.',
    'DE score': 'Evaluates continuous differential-expression evidence or effect scores.',
    'DE ranking': 'Evaluates an ordered list of genes.',
    'DEG set': 'Evaluates a binary or top-K set of differentially expressed genes.',
    'DEG direction': 'Evaluates up- versus down-regulation classes.',
  } as Record<string, string>)[value] ?? 'Differential-expression object evaluated by this protocol.'
  if (field === 'crossPerturbation') return value === 'Per condition'
    ? 'Scores each perturbation condition independently before any reporting aggregation.'
    : `${bandValueLabel(field, value)} jointly relates responses from multiple perturbations.`
  if (field === 'size') {
    if (value === 'N/A') return 'No top-K feature count defines this display bin.'
    if (value === 'truth-set-sized') {
      return 'Uses the observed truth-set size (number of observed differentially expressed genes) as the comparison feature count. Open a filled cell for the exact selection rule.'
    }
    if (value === 'variable') {
      return 'Uses a variable feature count across perturbations or datasets. Open a filled cell for the exact count and selection rule.'
    }
    return `Groups evaluations whose selected feature count falls in the ${bandValueLabel(field, value)} range. Open a filled cell for the exact count and selection rule.`
  }
  if (field === 'referencePopulation') return `Uses ${bandValueExpandedLabel(field, value).toLowerCase()} as the response reference population.`
  if (field === 'featureSet') return `Evaluates the ${bandValueExpandedLabel(field, value)} feature-set family. Open a filled cell for the exact selection rule.`
  if (field === 'targetPolicy') return value === 'ordinary'
    ? 'Target genes enter the comparison feature panel ordinarily without special exclusion or forced inclusion; protocols with unspecified target-gene handling are grouped here in the matrix. Open a filled cell for paper-level evidence.'
    : `Uses the ${bandValueExpandedLabel(field, value).toLowerCase()} target-gene policy. Open a filled cell for scope, ordering, and evidence.`
  if (field === 'space') return `Compares responses in ${bandValueExpandedLabel(field, value)}.`
  if (field === 'weighting') return value === 'uniform'
    ? 'Every evaluated feature contributes equally.'
    : 'Features receive unequal weights. Open a filled cell for the weight source and transformation.'
  return 'Readable matrix display bin.'
}

export function interventionCompositionKeys(context: ProtocolContext): string[] {
  try {
    const parsed = JSON.parse(context.intervention_compositions) as Array<Record<string, number>>
    return parsed.map((composition) => Object.entries(composition)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([kind, count]) => `${kind}:${count}`)
      .join('+'))
  } catch {
    return []
  }
}

export function interventionLabel(key: string): string {
  const components = Object.fromEntries(key.split('+').map((item) => {
    const [kind, count] = item.split(':')
    return [kind, Number(count)]
  }))
  const entries = Object.entries(components)
  if (entries.length > 1) {
    return entries.map(([kind, count]) => {
      if (kind === 'chemical') return `${count} ${count === 1 ? 'compound' : 'compounds'}`
      if (kind === 'genetic') return `${count} ${count === 1 ? 'gene' : 'genes'}`
      if (kind === 'biological') return `${count} biological`
      return `${count} ${kind}`
    }).join(' + ')
  }
  const [kind, count] = entries[0] ?? ['intervention', 1]
  if (kind === 'genetic') return count === 1 ? 'Single-gene perturbation' : count === 2 ? 'Two-gene perturbation' : `${count}-gene perturbation`
  if (kind === 'chemical') return count === 1 ? 'Single compound' : count === 2 ? 'Two-compound combination' : `${count}-compound combination`
  if (kind === 'biological') return count === 1 ? 'Biological perturbation' : `${count}-component biological perturbation`
  return formatToken(key)
}

export function targetContextDataLabel(value: string): string {
  if (value === 'no_target_context_data') return 'No target-context data'
  if (value === 'controls_only') return 'Controls only (zero-shot)'
  if (value === 'perturbation_responses_available') return 'Perturbation responses available (few-shot)'
  return formatToken(value)
}

export function contextHasIntervention(context: ProtocolContext, key: string): boolean {
  return interventionCompositionKeys(context).includes(key)
}

export function taskKey(context: ProtocolContext): string {
  return `${interventionCompositionKeys(context).join('|')}::${context.target_context_data}`
}

export function taskLabel(key: string): string {
  const [compositions, target] = key.split('::')
  return `${compositions.split('|').map(interventionLabel).join(' / ')} · ${targetContextDataLabel(target)}`
}

export function eligibleDatasets(
  datasets: Dataset[], contexts: ProtocolContext[], protocolsById: Map<string, Protocol>,
  minimumPapers = MIN_DATASET_PAPERS, intervention = '',
): Dataset[] {
  const papersByDataset = new Map<string, Set<string>>()
  for (const context of contexts) {
    if (!protocolsById.get(context.protocol_id)?.matrix_column) continue
    if (intervention && !contextHasIntervention(context, intervention)) continue
    const papers = papersByDataset.get(context.dataset) ?? new Set<string>()
    papers.add(context.paper)
    papersByDataset.set(context.dataset, papers)
  }
  return datasets.filter((dataset) =>
    (papersByDataset.get(dataset.id)?.size ?? 0) >= minimumPapers,
  )
}

export function eligibleDatasetsForInterventions(
  datasets: Dataset[], contexts: ProtocolContext[], protocolsById: Map<string, Protocol>,
  interventions: Set<string>, minimumPapers = 1,
): Dataset[] {
  if (interventions.size === 0) return []
  const papersByDataset = new Map<string, Set<string>>()
  for (const context of contexts) {
    if (!protocolsById.get(context.protocol_id)?.matrix_column) continue
    if (![...interventions].some((value) => contextHasIntervention(context, value))) continue
    const papers = papersByDataset.get(context.dataset) ?? new Set<string>()
    papers.add(context.paper)
    papersByDataset.set(context.dataset, papers)
  }
  return datasets.filter((dataset) =>
    (papersByDataset.get(dataset.id)?.size ?? 0) >= minimumPapers,
  )
}

export function availableInterventionKeys(
  contexts: ProtocolContext[], protocolsById: Map<string, Protocol>,
): string[] {
  const papersByIntervention = new Map<string, Set<string>>()
  for (const context of contexts) {
    if (!protocolsById.get(context.protocol_id)?.matrix_column) continue
    for (const key of interventionCompositionKeys(context)) {
      const papers = papersByIntervention.get(key) ?? new Set<string>()
      papers.add(context.paper)
      papersByIntervention.set(key, papers)
    }
  }
  return [...papersByIntervention]
    .sort(([leftKey, leftPapers], [rightKey, rightPapers]) =>
      rightPapers.size - leftPapers.size || interventionLabel(leftKey).localeCompare(interventionLabel(rightKey)),
    )
    .map(([key]) => key)
}

export function availableTaskKeys(
  contexts: ProtocolContext[], dataset: string, protocolsById: Map<string, Protocol>,
): string[] {
  const papersByTask = new Map<string, Set<string>>()
  for (const context of contexts) {
    if (context.dataset !== dataset || !protocolsById.get(context.protocol_id)?.matrix_column) continue
    const key = taskKey(context)
    const papers = papersByTask.get(key) ?? new Set<string>()
    papers.add(context.paper)
    papersByTask.set(key, papers)
  }
  return [...papersByTask]
    .sort(([leftKey, leftPapers], [rightKey, rightPapers]) =>
      rightPapers.size - leftPapers.size || taskLabel(leftKey).localeCompare(taskLabel(rightKey)),
    )
    .map(([key]) => key)
}

export function tierMatches(value: string, tier: ReportingTier): boolean {
  if (tier === 'main') return value === 'main'
  if (tier === 'supplementary') return value === 'supplementary'
  // The combined view is deliberately the no-tier-restriction view. Many
  // contexts predate tier curation and must remain inspectable rather than
  // silently disappearing from the atlas.
  return true
}

function visibleTargetPolicy(value: string): string {
  return !value || value === 'unspecified' ? 'ordinary' : value
}

export function visibleIdentity(protocol: Protocol): string {
  return protocol.matrix_column.replace(/(^|__)target-unspecified(?=__|$)/, '$1target-ordinary')
}

function visibleFeatureSet(value: string): string {
  return value === 'DEG-effect' || value === 'DEG-significance' ? 'DEG' : value
}

export function metricFamily(protocol: Protocol): string {
  return ({
    centroid: 'Expression centroid',
    marginal_distribution: 'Marginal distribution',
    joint_distribution: 'Joint distribution',
    differential_expression: 'Differential expression',
    composition: 'Cell composition',
  } as Record<string, string>)[protocol.metric_family] ?? 'Other'
}

function deObject(protocol: Protocol): string {
  if (protocol.metric_family !== 'differential_expression' && protocol.population !== 'DE') {
    return 'N/A'
  }
  if (!protocol.de_definition) return 'N/A'
  try {
    const value = JSON.parse(protocol.de_definition) as { evaluated_object?: string }
    return ({
      continuous_score: 'DE score', continuous_evidence: 'DE score', ranked_genes: 'DE ranking',
      top_k_set: 'DEG set', binary_calls: 'DEG set', signed_classes: 'DEG direction',
    } as Record<string, string>)[value.evaluated_object ?? ''] ?? 'Pending evidence review'
  } catch {
    return 'Pending evidence review'
  }
}

export const CROSS_CONDITION_AXES = new Set([
  'across_conditions',
  'across_conditions_per_feature',
  'across_conditions_and_features',
  'other',
])

export function wideProtocol(protocol: Protocol): WideProtocol {
  const featureSet = visibleFeatureSet(protocol.feature_set)
  const crossPerturbation = protocol.cross_perturbation_group
    ? formatToken(protocol.cross_perturbation_group)
    : protocol.comparison_axis && CROSS_CONDITION_AXES.has(protocol.comparison_axis)
      ? formatToken(protocol.comparison_axis)
      : 'Per condition'
  return {
    id: visibleIdentity(protocol),
    metricFamily: metricFamily(protocol),
    metric: protocol.wide_display_family || protocol.metric_canonical,
    population: protocol.population,
    referencePopulation: formatToken(protocol.reference_population || 'none'),
    featureSet,
    targetPolicy: visibleTargetPolicy(protocol.target_gene_policy),
    size: featureSet === 'All' ? 'N/A' : (protocol.feature_k_bin || 'N/A'),
    space: protocol.space === 'FM' ? 'NLE' : protocol.space,
    weighting: !protocol.weighting || protocol.weighting === 'uniform' || protocol.weighting === 'unspecified'
      ? 'uniform'
      : 'weighted',
    deObject: deObject(protocol),
    crossPerturbation,
    prevalence: 0,
  }
}

export function wideProtocolTitle(protocol: Protocol): string {
  const wide = wideProtocol(protocol)
  const feature = wide.size === 'N/A'
    ? protocolValueLabel('featureSet', wide.featureSet)
    : `${protocolValueLabel('featureSet', wide.featureSet)} (${protocolValueLabel('size', wide.size)})`
  return [
    displayToken(wide.metric),
    protocolValueLabel('population', wide.population),
    protocolValueLabel('centering', protocol.centering),
    feature,
    protocolValueLabel('space', wide.space),
  ].filter(Boolean).join(' · ')
}

export function wideProtocolDisplayTitle(protocol: WideProtocol): string {
  const feature = protocol.size === 'N/A'
    ? protocolValueLabel('featureSet', protocol.featureSet)
    : `${protocolValueLabel('featureSet', protocol.featureSet)} (${protocolValueLabel('size', protocol.size)})`
  return [
    displayToken(protocol.metric),
    protocolValueLabel('population', protocol.population),
    feature,
    protocolValueLabel('space', protocol.space),
  ].filter(Boolean).join(' · ')
}

export function cellKey(paperId: string, wideProtocolId: string): string {
  return `${paperId}\u0000${wideProtocolId}`
}

export function buildCells(
  contexts: ProtocolContext[], protocolsById: Map<string, Protocol>,
): Map<string, MatrixCell> {
  const cells = new Map<string, MatrixCell>()
  for (const context of contexts) {
    const protocol = protocolsById.get(context.protocol_id)
    if (!protocol?.matrix_column) continue
    const wideProtocolId = visibleIdentity(protocol)
    const key = cellKey(context.paper, wideProtocolId)
    const cell = cells.get(key) ?? {
      paperId: context.paper, wideProtocolId, protocolIds: [], contextIds: [],
    }
    if (!cell.protocolIds.includes(protocol.protocol_id)) cell.protocolIds.push(protocol.protocol_id)
    if (!cell.contextIds.includes(context.protocol_context_id)) cell.contextIds.push(context.protocol_context_id)
    cells.set(key, cell)
  }
  return cells
}

export function sortPapers(papers: Paper[]): Paper[] {
  const roleIndex = new Map(VISIBLE_ROLE_ORDER.map((role, index) => [role, index]))
  return [...papers].sort((left, right) => {
    const role = (roleIndex.get(visiblePublicationRole(left.publication_role)) ?? 99)
      - (roleIndex.get(visiblePublicationRole(right.publication_role)) ?? 99)
    if (role) return role
    const date = left.sort_date.localeCompare(right.sort_date)
    if (date) return date
    return left.authors_display.localeCompare(right.authors_display)
  })
}

export function compareBandValues(field: keyof WideProtocol, left: string, right: string): number {
  if (field === 'metric') {
    return bandValueExpandedLabel('metric', left).localeCompare(bandValueExpandedLabel('metric', right))
      || left.localeCompare(right)
  }
  const order = BAND_VALUE_ORDER[field]
  if (order) {
    const leftIndex = order.indexOf(left)
    const rightIndex = order.indexOf(right)
    const leftRank = leftIndex === -1 ? order.length : leftIndex
    const rightRank = rightIndex === -1 ? order.length : rightIndex
    if (leftRank !== rightRank) return leftRank - rightRank
  }
  return left.localeCompare(right)
}

export function sortWideProtocols(
  protocols: WideProtocol[],
  grouping: ColumnGrouping = 'representation-first',
): WideProtocol[] {
  const groupIndex = new Map(METRIC_FAMILY_ORDER.map((group, index) => [group, index]))
  const order = bandOrderForGrouping(grouping)
  const metricPopularity = new Map<string, number>()
  if (grouping === 'metric-grouped') {
    for (const protocol of protocols) {
      const key = `${protocol.population}\u0000${protocol.metricFamily}\u0000${protocol.metric}`
      metricPopularity.set(key, (metricPopularity.get(key) ?? 0) + Math.max(1, protocol.prevalence))
    }
  }
  return [...protocols].sort((left, right) => {
    for (const field of order) {
      if (field === 'metric') {
        const group = (groupIndex.get(left.metricFamily) ?? 99) - (groupIndex.get(right.metricFamily) ?? 99)
        if (group) return group
        if (grouping === 'metric-grouped') {
          const leftKey = `${left.population}\u0000${left.metricFamily}\u0000${left.metric}`
          const rightKey = `${right.population}\u0000${right.metricFamily}\u0000${right.metric}`
          const popDiff = (metricPopularity.get(rightKey) ?? 0) - (metricPopularity.get(leftKey) ?? 0)
          if (popDiff) return popDiff
        }
      } else if (field === 'deObject' && grouping === 'representation-first') {
        const group = (groupIndex.get(left.metricFamily) ?? 99) - (groupIndex.get(right.metricFamily) ?? 99)
        if (group) return group
      }
      const comparison = compareBandValues(field, String(left[field]), String(right[field]))
      if (comparison) return comparison
    }
    if (left.prevalence !== right.prevalence) return right.prevalence - left.prevalence
    return left.id.localeCompare(right.id)
  })
}

export function paperLabel(paper: Paper): string {
  if (paper.publication_role === 'competition') {
    return `${challengeName(paper)} (${paper.year ?? 'n.d.'})`
  }
  const firstAuthor = paper.authors[0]?.split(' ').at(-1) || paper.paper
  return `${firstAuthor} et al. (${paper.year ?? 'n.d.'})`
}

function firstAuthorSurname(paper: Paper): string {
  return paper.authors[0]?.split(' ').at(-1) || paper.paper
}

const MODEL_NAME_OVERRIDES: Record<string, string> = {
  adaPert: 'AdaPert',
  cellot: 'CellOT',
  dynamo: 'Dynamo',
  garm: 'GARM',
  hoEMBERContextualizedGene2026: 'EMBER',
  huangPredictingSinglecellCellular2024: 'cycleCDR',
  luoDirectionConstrained2025: 'DC-DSB',
  martensEnhancingGenerativePerturbation2024a: 'GP+LLM',
  pallaTabularFoundationModels2026: 'TabPFN/TabICL',
  ramakrishnanModelingGeneExpression2025: 'MLP+Hist',
  sunRethinkingPerturbationPrediction2026: 'MV/kNN',
  tanBioDSNN2025: 'BioDSNN',
  perturbGraph: 'PerturbGraph',
  'x-pert': 'X-Pert',
}

function challengeName(paper: Paper): string {
  return paper.display_name
    || paper.title.split(':', 1)[0].trim()
    || firstAuthorSurname(paper)
}

function modelName(paper: Paper): string {
  if (MODEL_NAME_OVERRIDES[paper.paper]) return MODEL_NAME_OVERRIDES[paper.paper]

  const normalizedId = paper.paper.toLowerCase().replace(/[^a-z0-9]/g, '')
  const titleTokens = paper.title.match(/[A-Za-z0-9]+(?:[-+][A-Za-z0-9]+)*/g) ?? []
  const titleSpelling = titleTokens.find((token) => (
    token.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedId
  ))
  if (titleSpelling) return titleSpelling

  const titlePrefix = paper.title.split(':', 1)[0].trim()
  if (paper.title.includes(':') && titlePrefix.length <= 28) return titlePrefix

  // Most curated model-paper identifiers are already the model name. Long
  // author-year citekeys are not, so they fall back to the author's surname
  // until the public paper registry gains an explicit model-name field.
  if (!/\d{4}/.test(paper.paper) && paper.paper.length <= 28) return paper.paper
  return firstAuthorSurname(paper)
}

export function matrixPaperLabel(paper: Paper): string {
  let label: string
  if (paper.publication_role === 'benchmark_paper') label = firstAuthorSurname(paper)
  else if (paper.publication_role === 'model_paper' || paper.publication_role === 'model_release') label = modelName(paper)
  else if (paper.publication_role === 'competition') label = challengeName(paper)
  else label = /\d{4}/.test(paper.paper) ? firstAuthorSurname(paper) : displayToken(paper.paper)
  return `${label} (${paper.year ?? 'n.d.'})`
}

