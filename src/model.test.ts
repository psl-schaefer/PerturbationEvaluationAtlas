import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  bandValueDescription, bandValueLabel, buildCells, matrixPaperLabel, sortPapers, taskLabel, tierMatches,
  visibleIdentity, wideProtocol, wideProtocolTitle,
} from './model'
import type { Paper, Protocol, ProtocolContext } from './types'

function protocol(overrides: Partial<Protocol> = {}): Protocol {
  return {
    protocol_id: 'protocol-1', work_id: 'work-1', paper: 'paper-1', role: 'model_paper',
    record_type: 'paper', coverage: '', reporting_tiers: 'main', contexts: 'context-1',
    datasets: 'dataset-1', observed_representation: '', predicted_representation: '',
    population: 'PBULK', centering: 'control-centered', reference_population: 'control',
    reference_details: '', feature_set: 'DEG', feature_ranking_basis: 'effect', feature_details: '',
    feature_k: '20', feature_k_bin: '1-50', feature_universe_set: '', feature_universe_k: '',
    feature_universe_ranking: '', feature_de_definition: '', space: 'GEX',
    weighting: 'uniform', weight_source: '', weight_reference: '', weight_data: '',
    weight_transform: '', metric_family: 'centroid', metric_reported: 'Pearson',
    metric_canonical: 'pearson', ranking_equivalence_family: 'pearson', wide_display_family: 'pearson',
    matrix_column: 'PBULK__GEX__control-centered__DEG-effect-1-50__uniform__pearson',
    confidence: 'explicit', evidence_ids: '', evaluation_sampling: '',
    cross_perturbation_group: '', cross_perturbation_method: '', de_definition: '',
    code_review_outcome: 'no_verifiable_code', code_review_evidence_ids: '',
    code_review_details: '', details: '', ...overrides,
  }
}

function context(overrides: Partial<ProtocolContext> = {}): ProtocolContext {
  return {
    protocol_context_id: 'context-1', protocol_id: 'protocol-1', work_id: 'work-1',
    paper: 'paper-1', role: 'model_paper', context_id: 'source-context', dataset: 'dataset-1',
    dataset_reported: '', dataset_identity_relation: '', dataset_identity_details: '',
    subset_scope: 'unknown', subset_ids: '', additional_subset_details: '',
    perturbation_modality: 'single_gene', generalization_target: 'unseen_perturbation',
    evaluation_sampling: '', reporting_tier: 'main', reporting_tier_evidence_ids: '',
    reporting_tier_details: '', evidence_ids: '', details: '', ...overrides,
  }
}

describe('wide protocol model', () => {
  it('uses the reviewed build-time display identity without frontend reinterpretation', () => {
    const value = protocol()
    expect(visibleIdentity(value)).toBe(value.matrix_column)
  })

  it('never assigns a top-K bin to all-gene protocols', () => {
    expect(wideProtocol(protocol({ feature_set: 'All', feature_k_bin: '>1000' })).size).toBe('N/A')
  })

  it('renders a readable display-bin title without exposing the internal matrix key', () => {
    expect(wideProtocolTitle(protocol())).toBe('Pearson · PBULK · Control-Centered · DEG (1-50) · GEX')
  })

  it('renders matrix-band values as human-facing labels with inspectable definitions', () => {
    expect(bandValueLabel('metric', 'mean-marginal-mmd-rbf')).toBe('Mean marginal MMD RBF')
    expect(bandValueLabel('metric', 'transposed-retrieval-rank-MSE')).toBe('Transposed retrieval rank MSE')
    expect(bandValueDescription('population', 'PBULK')).toContain('pseudobulk')
    expect(bandValueDescription('size', '1-50')).toContain('Exact K')
  })

  it('uses compact role-specific matrix row labels', () => {
    const base: Paper = {
      work_id: '', paper: 'benchmark', citekey: '', title: 'A benchmark',
      authors: ['Ada Lovelace'], authors_display: 'Ada Lovelace', date: '',
      date_precision: '', sort_date: '', year: 2025, publication_role: 'benchmark_paper',
      item_type: '', venue: '', doi: '', url: '', notes: [], citation_count: null,
      citation_source: '', citation_retrieved_at: '',
    }
    expect(matrixPaperLabel(base)).toBe('Lovelace')
    expect(matrixPaperLabel({
      ...base, paper: 'cradleVAE', title: 'CRADLE-VAE: a model', publication_role: 'model_paper',
    })).toBe('CRADLE-VAE')
    expect(matrixPaperLabel({
      ...base, paper: 'cellot', title: 'Learning perturbations', publication_role: 'model_paper',
    })).toBe('CellOT')
    expect(matrixPaperLabel({
      ...base, paper: 'pallaTabularFoundationModels2026',
      title: 'Tabular Foundation Models Are Competitive', publication_role: 'model_paper',
    })).toBe('TabPFN/TabICL')
  })

  it('keeps main and supplementary tier semantics distinct', () => {
    expect(tierMatches('main', 'main')).toBe(true)
    expect(tierMatches('supplementary', 'main')).toBe(false)
    expect(tierMatches('supplementary', 'main_and_supplementary')).toBe(true)
    expect(tierMatches('', 'main_and_supplementary')).toBe(true)
  })

  it('merges atomic records into one paper-by-visible-protocol cell', () => {
    const first = protocol()
    const second = protocol({ protocol_id: 'protocol-2', feature_ranking_basis: 'significance' })
    const cells = buildCells(
      [context(), context({ protocol_context_id: 'context-2', protocol_id: 'protocol-2' })],
      new Map([[first.protocol_id, first], [second.protocol_id, second]]),
    )
    expect(cells.size).toBe(1)
    expect([...cells.values()][0].protocolIds).toEqual(['protocol-1', 'protocol-2'])
  })
})

describe('paper and task semantics', () => {
  it('uses the agreed task label', () => {
    expect(taskLabel('single_gene::unseen_perturbation')).toBe('Unseen single-gene')
  })

  it('sorts role blocks before exact chronology', () => {
    const base = {
      work_id: '', citekey: '', authors: ['A Example'], authors_display: 'A Example',
      date: '', date_precision: 'day', year: 2025, item_type: '', venue: '', doi: '',
      url: '', notes: [], citation_count: null, citation_source: '', citation_retrieved_at: '',
    }
    const papers = [
      { ...base, paper: 'model', title: 'Model', publication_role: 'model_paper', sort_date: '2024-01-01' },
      { ...base, paper: 'benchmark-late', title: 'Late', publication_role: 'benchmark_paper', sort_date: '2025-02-01' },
      { ...base, paper: 'benchmark-early', title: 'Early', publication_role: 'benchmark_paper', sort_date: '2025-01-01' },
    ] as Paper[]
    expect(sortPapers(papers).map((paper) => paper.paper)).toEqual([
      'benchmark-early', 'benchmark-late', 'model',
    ])
  })
})

describe('exported public snapshot', () => {
  const dataRoot = resolve(process.cwd(), 'public/data')
  const papers = JSON.parse(readFileSync(resolve(dataRoot, 'papers.json'), 'utf8')) as Paper[]
  const protocols = JSON.parse(readFileSync(resolve(dataRoot, 'protocols.json'), 'utf8')) as Protocol[]
  const contexts = JSON.parse(readFileSync(resolve(dataRoot, 'contexts.json'), 'utf8')) as ProtocolContext[]

  it('contains the five challenge records in the audited v3 database', () => {
    expect(papers.filter((paper) => paper.publication_role === 'competition')).toHaveLength(5)
    expect(papers.filter((paper) => paper.publication_role === 'competition').every((paper) => paper.year)).toBe(true)
  })

  it('uses Ni et al.\'s online-publication date for chronology', () => {
    const paper = papers.find((item) => item.citekey === 'niBenchmarkingBiologicalKnowledgegraph2027')
    expect(paper).toMatchObject({ date: '2026-10-09', year: 2026, sort_date: '2026-10-09' })
  })

  it('has resolvable protocol references and a non-empty default stratum', () => {
    const ids = new Set(protocols.map((item) => item.protocol_id))
    expect(contexts.every((item) => ids.has(item.protocol_id))).toBe(true)
    expect(contexts.some((item) =>
      item.dataset === 'replogle2022_k562_essential' &&
      item.perturbation_modality === 'single_gene' &&
      item.generalization_target === 'unseen_perturbation' &&
      item.reporting_tier === 'main',
    )).toBe(true)
  })

  it('contains no local filesystem provenance', () => {
    const serialized = JSON.stringify({ papers, protocols, contexts })
    expect(serialized).not.toMatch(/\/Users\/|file:\/\/|\\\\Users\\\\/)
  })
})
