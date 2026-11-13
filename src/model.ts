import type {
  MatrixCell, Paper, Protocol, ProtocolContext, PublicationRole,
  ReportingTier, WideProtocol,
} from './types'

export const ROLE_LABELS: Record<PublicationRole, string> = {
  benchmark_paper: 'Benchmark Papers',
  model_paper: 'Model Papers',
  competition: 'Competitions',
}
export const ROLE_ORDER: PublicationRole[] = [
  'benchmark_paper', 'model_paper', 'competition',
]
export const METRIC_GROUP_ORDER = [
  'correlation', 'error', 'direction/classification', 'DE retrieval',
  'distribution', 'identity retrieval', 'cross-perturbation', 'other',
]

const ERROR_METRICS = new Set([
  'MSE', 'MAE', 'R2', 'relative-mae', 'variance-relative-mae',
  'skewness-relative-mae', 'excess-kurtosis-relative-mae',
  'explained-variance', 'clipped-r2',
])
const CORRELATION_METRICS = new Set([
  'pearson', 'pooled-pearson', 'spearman', 'cosine',
  'concordance-correlation', 'correlation-unspecified',
])
const DIRECTION_METRICS = new Set([
  'direction-agreement', 'opposite-direction-fraction', 'balanced-accuracy',
  'class-f1', 'class-recall', 'class-precision', 'macro-f1', 'accuracy',
])
const DE_RETRIEVAL_METRICS = new Set([
  'average-precision', 'pr-auc-trapezoidal', 'auprc', 'auroc', 'roc-auc',
  'recall-at-k', 'topk-overlap', 'topk-precision', 'topk-recall',
  'deg-identification-auprc', 'deg-identification-auroc',
  'deg-set-intersection', 'deg-set-overlap', 'de-set-overlap-accuracy', 'jaccard',
])

export function splitIds(value: string): string[] {
  return value ? value.split(';').map((item) => item.trim()).filter(Boolean) : []
}

export function formatToken(value: string): string {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function taskKey(context: ProtocolContext): string {
  return `${context.perturbation_modality}::${context.generalization_target}`
}

export function taskLabel(key: string): string {
  const [modality, target] = key.split('::')
  if (modality === 'single_gene' && target === 'unseen_perturbation') return 'Unseen single-gene'
  if (modality === 'gene_combination' && target === 'unseen_combination') return 'Unseen gene combination'
  if (modality === 'small_molecule' && target === 'unseen_perturbation') return 'Unseen small molecule'
  if (target === 'unseen_context') return `${formatToken(modality)} · unseen context`
  return `${formatToken(modality)} · ${formatToken(target)}`
}

export function tierMatches(value: string, tier: ReportingTier): boolean {
  if (tier === 'main') return value === 'main'
  if (tier === 'supplementary') return value === 'supplementary'
  // The combined view is deliberately the no-tier-restriction view. Many
  // contexts predate tier curation and must remain inspectable rather than
  // silently disappearing from the atlas.
  return true
}

function visibleMetric(protocol: Protocol): string {
  const value = protocol.matrix_column.split(' | ', 1)[0]
  return value === 'r2' ? 'R2' : value
}

export function visibleIdentity(protocol: Protocol): string {
  return protocol.matrix_column
    .replace(' | DEG-effect', ' | DEG')
    .replace(' | DEG-significance', ' | DEG')
}

function visibleFeatureSet(value: string): string {
  return value === 'DEG-effect' || value === 'DEG-significance' ? 'DEG' : value
}

function referencePopulation(protocol: Protocol): string {
  const value = (protocol.reference_basis || '').toLowerCase()
  if (!value || value === 'none') return 'none'
  if (value.includes('perturb') || value.includes('component')) return 'perturbations'
  if (value.includes('control') || value.includes('untreated')) return 'controls'
  return 'other'
}

export function metricGroup(protocol: Protocol): string {
  if (protocol.cross_perturbation_group) return 'cross-perturbation'
  const metric = visibleMetric(protocol)
  if (ERROR_METRICS.has(metric)) return 'error'
  if (CORRELATION_METRICS.has(metric)) return 'correlation'
  if (DIRECTION_METRICS.has(metric)) return 'direction/classification'
  if (DE_RETRIEVAL_METRICS.has(metric)) return 'DE retrieval'
  if (metric.includes('retrieval-rank')) return 'identity retrieval'
  if (
    protocol.metric_family === 'marginal_distribution' ||
    protocol.metric_family === 'joint_distribution' ||
    /(wasserstein|mmd|sinkhorn|energy|kl|nll)/i.test(metric)
  ) return 'distribution'
  return 'other'
}

export function wideProtocol(protocol: Protocol): WideProtocol {
  const featureSet = visibleFeatureSet(protocol.feature_set)
  return {
    id: visibleIdentity(protocol),
    metricGroup: metricGroup(protocol),
    metric: visibleMetric(protocol),
    population: protocol.population,
    referencePopulation: referencePopulation(protocol),
    featureSet,
    size: featureSet === 'All' ? 'N/A' : (protocol.feature_k_bin || 'N/A'),
    space: protocol.space,
    weighting: protocol.weighting === 'uniform' ? 'uniform' : 'weighted',
    prevalence: 0,
  }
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
  const roleIndex = new Map(ROLE_ORDER.map((role, index) => [role, index]))
  return [...papers].sort((left, right) => {
    const role = (roleIndex.get(left.publication_role) ?? 99) - (roleIndex.get(right.publication_role) ?? 99)
    if (role) return role
    const date = left.sort_date.localeCompare(right.sort_date)
    if (date) return date
    return left.authors_display.localeCompare(right.authors_display)
  })
}

export function sortWideProtocols(protocols: WideProtocol[]): WideProtocol[] {
  const groupIndex = new Map(METRIC_GROUP_ORDER.map((group, index) => [group, index]))
  return [...protocols].sort((left, right) => {
    const group = (groupIndex.get(left.metricGroup) ?? 99) - (groupIndex.get(right.metricGroup) ?? 99)
    if (group) return group
    const metric = left.metric.localeCompare(right.metric)
    if (metric) return metric
    if (left.prevalence !== right.prevalence) return right.prevalence - left.prevalence
    for (const field of ['population', 'referencePopulation', 'featureSet', 'size', 'space', 'weighting'] as const) {
      const comparison = left[field].localeCompare(right[field])
      if (comparison) return comparison
    }
    return left.id.localeCompare(right.id)
  })
}

export function paperLabel(paper: Paper): string {
  const firstAuthor = paper.authors[0]?.split(' ').at(-1) || paper.paper
  return `${firstAuthor} et al. (${paper.year ?? 'n.d.'})`
}

