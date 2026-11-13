import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  buildCells, sortPapers, taskLabel, tierMatches, visibleIdentity, wideProtocol,
} from './model'
import type { Paper, Protocol, ProtocolContext } from './types'

function protocol(overrides: Partial<Protocol> = {}): Protocol {
  return {
    protocol_id: 'protocol-1', work_id: 'work-1', paper: 'paper-1', role: 'model_paper',
    population: 'pbulk', centering: 'control_centered', reference_basis: 'control',
    reference_details: '', feature_set: 'DEG-effect', feature_ranking: 'effect',
    feature_k: '20', feature_k_bin: '1-50', space: 'GEX', space_method: '',
    weighting: 'uniform', weight_source: '', weight_reference: '', weight_data: '',
    weight_transform: '', metric_family: 'centroid', metric_reported: 'Pearson',
    metric_canonical: 'pearson', ranking_equivalence_family: 'pearson',
    matrix_column: 'pearson | pbulk | control-centered | DEG-effect | 1-50 | GEX | uniform',
    confidence: 'explicit', evidence_ids: '', normalization: '', evaluation_sampling: '',
    response_transform: '', cross_perturbation_group: '', cross_perturbation_method: '',
    de_object: '', de_evidence: '', de_calling: '', post_metric_status: '',
    post_metric_summary: '', details: '', ...overrides,
  }
}

function context(overrides: Partial<ProtocolContext> = {}): ProtocolContext {
  return {
    protocol_context_id: 'context-1', protocol_id: 'protocol-1', work_id: 'work-1',
    paper: 'paper-1', role: 'model_paper', context_id: 'source-context', dataset: 'dataset-1',
    dataset_reported: '', dataset_identity_relation: '', dataset_identity_details: '',
    perturbation_modality: 'single_gene', generalization_target: 'unseen_perturbation',
    evaluation_sampling: '', reporting_tier: 'main', reporting_tier_evidence_ids: '',
    reporting_tier_details: '', evidence_ids: '', details: '', ...overrides,
  }
}

describe('wide protocol model', () => {
  it('collapses DEG ranking variants only in the visible identity', () => {
    const value = protocol()
    expect(visibleIdentity(value)).toContain(' | DEG | ')
    expect(value.matrix_column).toContain('DEG-effect')
  })

  it('never assigns a top-K bin to all-gene protocols', () => {
    expect(wideProtocol(protocol({ feature_set: 'All', feature_k_bin: '>1000' })).size).toBe('N/A')
  })

  it('keeps main and supplementary tier semantics distinct', () => {
    expect(tierMatches('main', 'main')).toBe(true)
    expect(tierMatches('supplementary', 'main')).toBe(false)
    expect(tierMatches('supplementary', 'main_and_supplementary')).toBe(true)
    expect(tierMatches('', 'main_and_supplementary')).toBe(true)
  })

  it('merges atomic records into one paper-by-visible-protocol cell', () => {
    const first = protocol()
    const second = protocol({ protocol_id: 'protocol-2', feature_set: 'DEG-significance' })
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

  it('contains the six curated competitions', () => {
    expect(papers.filter((paper) => paper.publication_role === 'competition')).toHaveLength(6)
    expect(papers.filter((paper) => paper.publication_role === 'competition').every((paper) => paper.year)).toBe(true)
  })

  it('has resolvable protocol references and a non-empty default stratum', () => {
    const ids = new Set(protocols.map((item) => item.protocol_id))
    expect(contexts.every((item) => ids.has(item.protocol_id))).toBe(true)
    expect(contexts.some((item) =>
      item.dataset === 'replogle_k562_essential' &&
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
