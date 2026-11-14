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
export const METRIC_FAMILY_ORDER = [
  'Expression centroid', 'Marginal distribution', 'Joint distribution',
  'Differential expression', 'Cell composition', 'Other',
]

export function splitIds(value: string): string[] {
  return value ? value.split(';').map((item) => item.trim()).filter(Boolean) : []
}

export function formatToken(value = ''): string {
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

export function visibleIdentity(protocol: Protocol): string {
  return protocol.matrix_column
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

export function wideProtocol(protocol: Protocol): WideProtocol {
  const featureSet = visibleFeatureSet(protocol.feature_set)
  return {
    id: visibleIdentity(protocol),
    metricFamily: metricFamily(protocol),
    metric: protocol.wide_display_family || protocol.metric_canonical,
    population: protocol.population,
    referencePopulation: formatToken(protocol.reference_population || 'none'),
    featureSet,
    size: featureSet === 'All' ? 'N/A' : (protocol.feature_k_bin || 'N/A'),
    space: protocol.space === 'FM' ? 'NLE' : protocol.space,
    weighting: protocol.weighting === 'uniform' ? 'uniform' : 'weighted',
    deObject: deObject(protocol),
    crossPerturbation: protocol.cross_perturbation_group
      ? formatToken(protocol.cross_perturbation_group)
      : 'Per condition',
    prevalence: 0,
  }
}

export function wideProtocolTitle(protocol: Protocol): string {
  const wide = wideProtocol(protocol)
  const feature = wide.size === 'N/A'
    ? wide.featureSet
    : `${wide.featureSet} (${wide.size})`
  return [
    formatToken(wide.metric), wide.population, formatToken(protocol.centering),
    feature, wide.space,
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
  const roleIndex = new Map(ROLE_ORDER.map((role, index) => [role, index]))
  return [...papers].sort((left, right) => {
    const role = (roleIndex.get(left.publication_role) ?? 99) - (roleIndex.get(right.publication_role) ?? 99)
    if (role) return role
    const date = left.sort_date.localeCompare(right.sort_date)
    if (date) return date
    return left.authors_display.localeCompare(right.authors_display)
  })
}

export function sortWideProtocols(
  protocols: WideProtocol[], order: 'metric-first' | 'representation-first' = 'metric-first',
): WideProtocol[] {
  const groupIndex = new Map(METRIC_FAMILY_ORDER.map((group, index) => [group, index]))
  return [...protocols].sort((left, right) => {
    if (order === 'representation-first') {
      for (const field of ['population', 'space', 'metricFamily', 'metric'] as const) {
        const comparison = left[field].localeCompare(right[field])
        if (comparison) return comparison
      }
    }
    const group = (groupIndex.get(left.metricFamily) ?? 99) - (groupIndex.get(right.metricFamily) ?? 99)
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

