import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CellDetails } from './Details'
import type { Evidence, MatrixCell, Protocol, ProtocolContext } from './types'

function protocol(id: string, title: string, evidenceIds: string): Protocol {
  return {
    protocol_id: id, work_id: 'work-1', paper: 'paper-1', role: 'benchmark_paper',
    record_type: 'paper', coverage: '', reporting_tiers: 'main', contexts: 'context-1',
    datasets: 'dataset-1', observed_representation: '', predicted_representation: '',
    population: 'PBULK', centering: 'control-centered', reference_population: 'control',
    reference_details: '', feature_set: 'All', feature_ranking_basis: '', feature_details: '',
    feature_k: '', feature_k_bin: '', feature_universe_set: '', feature_universe_k: '',
    feature_universe_ranking: '', feature_de_definition: '', space: 'GEX', weighting: 'uniform',
    target_gene_policy: 'ordinary', target_policy_details: 'Target treated ordinarily.',
    target_policy_evidence_ids: evidenceIds, target_policy_confidence: 'explicit',
    target_policy_unresolved_reason: '',
    weight_source: '', weight_reference: '', weight_data: '', weight_transform: '',
    metric_family: 'centroid', metric_reported: title, metric_canonical: title.toLowerCase(),
    ranking_equivalence_family: title.toLowerCase(), wide_display_family: title.toLowerCase(),
    matrix_column: 'Shared wide protocol', confidence: 'explicit', evidence_ids: evidenceIds,
    evaluation_sampling: '', cross_perturbation_group: '', cross_perturbation_method: '',
    de_definition: '', code_review_outcome: 'no_verifiable_code', code_review_evidence_ids: '',
    code_review_details: '', details: `${title} description`,
  }
}

function context(id: string, protocolId: string, evidenceIds = ''): ProtocolContext {
  return {
    protocol_context_id: id, protocol_id: protocolId, work_id: 'work-1', paper: 'paper-1',
    role: 'benchmark_paper', context_id: 'context-1', dataset: 'dataset-1',
    dataset_reported: 'Dataset One', dataset_identity_relation: 'canonical',
    dataset_identity_details: '', subset_scope: 'unknown', subset_ids: '',
    additional_subset_details: '', intervention_compositions: '[{"genetic":1}]',
    target_context_data: 'perturbation_responses_available',
    target_context_combination_component_support: '', dose_generalization: '',
    time_generalization: '', composition_reporting: '', split_provenance: '',
    external_training_provenance: '', evaluation_sampling: '',
    reporting_tier: 'main', reporting_tier_evidence_ids: '', reporting_tier_details: '',
    evidence_ids: evidenceIds, details: '',
  }
}

function evidence(
  id: string, excerpt: string, sourceType = 'paper', overrides: Partial<Evidence> = {},
): Evidence {
  return {
    evidence_id: id, work_id: 'work-1', paper: 'paper-1', source_type: sourceType,
    source_url: 'https://example.org/source', document_sha256: '', line_start: '', line_end: '',
    locator: `${sourceType} locator`, excerpt, interpretation: `Interpretation for ${id}`,
    repo_url: '', commit: '', file_path: '', permalink: '', protocol_ids: '', context_ids: '',
    reporting_pipeline_ids: '',
    ...overrides,
  }
}

const cell: MatrixCell = {
  paperId: 'paper-1', wideProtocolId: 'Shared wide protocol',
  protocolIds: ['protocol-a', 'protocol-b'], contextIds: ['context-a', 'context-b'],
}

describe('CellDetails evidence hierarchy', () => {
  it('renders each atomic protocol evidence directly inside its own card', () => {
    const protocols = [
      protocol('protocol-a', 'Protocol A', 'evidence-a;shared-evidence'),
      protocol('protocol-b', 'Protocol B', 'evidence-b;shared-evidence'),
    ]
    const contexts = [context('context-a', 'protocol-a'), context('context-b', 'protocol-b')]
    const evidenceRecords = [
      evidence('evidence-a', 'Only protocol A evidence'),
      evidence('evidence-b', 'Only protocol B evidence', 'supplement'),
      evidence('shared-evidence', 'Shared atomic evidence', 'code'),
    ]

    const html = renderToStaticMarkup(<CellDetails
      cell={cell}
      protocolsById={new Map(protocols.map((item) => [item.protocol_id, item]))}
      contextsById={new Map(contexts.map((item) => [item.protocol_context_id, item]))}
      evidenceById={new Map(evidenceRecords.map((item) => [item.evidence_id, item]))}
    />)

    const protocolA = html.indexOf('Protocol A')
    const protocolAEvidence = html.indexOf('Only protocol A evidence')
    const protocolB = html.indexOf('Protocol B')
    const protocolBEvidence = html.indexOf('Only protocol B evidence')

    expect(protocolA).toBeLessThan(protocolAEvidence)
    expect(protocolAEvidence).toBeLessThan(protocolB)
    expect(protocolB).toBeLessThan(protocolBEvidence)
    expect(html.match(/Shared atomic evidence/g)).toHaveLength(2)
  })

  it('keeps dataset and task evidence outside the atomic protocol cards', () => {
    const protocols = [
      protocol('protocol-a', 'Protocol A', 'evidence-a'),
      protocol('protocol-b', 'Protocol B', 'evidence-b'),
    ]
    const contexts = [
      context('context-a', 'protocol-a', 'context-evidence'),
      context('context-b', 'protocol-b', 'context-evidence'),
    ]
    const evidenceRecords = [
      evidence('evidence-a', 'Only protocol A evidence'),
      evidence('evidence-b', 'Only protocol B evidence'),
      evidence('context-evidence', 'Dataset and task evidence excerpt'),
    ]

    const html = renderToStaticMarkup(<CellDetails
      cell={cell}
      protocolsById={new Map(protocols.map((item) => [item.protocol_id, item]))}
      contextsById={new Map(contexts.map((item) => [item.protocol_context_id, item]))}
      evidenceById={new Map(evidenceRecords.map((item) => [item.evidence_id, item]))}
    />)

    const protocolB = html.indexOf('Protocol B')
    const contextHeading = html.indexOf('Dataset and task evidence')
    const contextEvidence = html.indexOf('Dataset and task evidence excerpt')

    expect(protocolB).toBeLessThan(contextHeading)
    expect(contextHeading).toBeLessThan(contextEvidence)
    expect(html.match(/Dataset and task evidence excerpt/g)).toHaveLength(1)
  })

  it('distinguishes source types and exposes immutable code permalinks', () => {
    const protocolA = protocol(
      'protocol-a', 'Protocol A',
      'paper-evidence;supplement-evidence;source-data-evidence;documentation-evidence;code-evidence',
    )
    const evidenceRecords = [
      evidence('paper-evidence', 'Paper excerpt'),
      evidence('supplement-evidence', 'Supplement excerpt', 'supplement'),
      evidence('source-data-evidence', 'Source data excerpt', 'source_data'),
      evidence('documentation-evidence', 'Documentation excerpt', 'project_documentation'),
      evidence('code-evidence', 'Code excerpt', 'code', {
        permalink: 'https://github.com/example/project/blob/abc123/metrics.py#L10-L20',
        repo_url: 'https://github.com/example/project', commit: 'abc123', file_path: 'metrics.py',
      }),
    ]

    const html = renderToStaticMarkup(<CellDetails
      cell={{ ...cell, protocolIds: ['protocol-a'], contextIds: ['context-a'] }}
      protocolsById={new Map([[protocolA.protocol_id, protocolA]])}
      contextsById={new Map([['context-a', context('context-a', 'protocol-a')]])}
      evidenceById={new Map(evidenceRecords.map((item) => [item.evidence_id, item]))}
    />)

    for (const source of ['paper', 'supplement', 'source-data', 'documentation', 'code']) {
      expect(html).toContain(`evidence-${source}`)
    }
    expect(html).toContain('Immutable code permalink')
    expect(html).toContain('https://github.com/example/project/blob/abc123/metrics.py#L10-L20')
  })

  it('renders controlled protocol values as readable labels', () => {
    const protocolA = protocol('protocol-a', 'rho_fwd (gene space)', '')
    protocolA.metric_canonical = 'normalized_frobenius_error'
    protocolA.feature_set = 'HVG'
    protocolA.feature_k = '3,000 base HVGs + forced targets (3,018–3,142 total)'
    protocolA.feature_ranking_basis = ''
    protocolA.cross_perturbation_group = 'pooled_response'
    protocolA.code_review_outcome = 'code_evidence_linked'

    const html = renderToStaticMarkup(<CellDetails
      cell={{ ...cell, protocolIds: ['protocol-a'], contextIds: ['context-a'] }}
      protocolsById={new Map([[protocolA.protocol_id, protocolA]])}
      contextsById={new Map([['context-a', context('context-a', 'protocol-a')]])}
      evidenceById={new Map()}
    />)

    expect(html).toContain('Normalized Frobenius error')
    expect(html).toContain('Reported metric')
    expect(html).toContain('rho_fwd (gene space)')
    expect(html).toContain('Pseudobulk (PBULK)')
    expect(html).toContain('<dt>Centering</dt><dd>Yes</dd>')
    expect(html).toContain('<dt>Reference population</dt><dd>Control population</dd>')
    expect(html).toContain('Highly variable genes (HVGs)')
    expect(html).toContain('Gene expression (GEX)')
    expect(html).toContain('Cross-condition · Pooled response')
    expect(html).not.toContain('<dt>Feature ranking</dt>')
    expect(html).not.toContain('Not applicable')
    expect(html).not.toContain('normalized_frobenius_error')
    expect(html).not.toContain('pooled_response')
    expect(html).not.toContain('code_evidence_linked')
  })

  it('consolidates feature set, ranking, universe, selection details, and DE definition into one row', () => {
    const deg = protocol('protocol-deg', 'Pearson (top-20 DEGs)', '')
    deg.feature_set = 'DEG'
    deg.feature_k = '20'
    deg.feature_ranking_basis = 'significance'
    deg.feature_details = 'observed perturbation-versus-control Scanpy default t-test ranking'
    deg.feature_universe_set = 'HVG'
    deg.feature_universe_k = '2000'
    deg.feature_universe_ranking = 'control_variance'
    deg.feature_de_definition = JSON.stringify({
      method: 't_test',
      reference_population: 'control',
      ranking_basis: 'significance',
    })

    const unknownRankingUniverse = protocol('protocol-reliflow', 'ReliFlow DEG metric', '')
    unknownRankingUniverse.feature_set = 'DEG'
    unknownRankingUniverse.feature_ranking_basis = 'effect'
    unknownRankingUniverse.feature_universe_set = 'HVG'
    unknownRankingUniverse.feature_universe_k = '5000'
    unknownRankingUniverse.feature_universe_ranking = 'unknown'

    const html = renderToStaticMarkup(<CellDetails
      cell={{ ...cell, protocolIds: ['protocol-deg', 'protocol-reliflow'], contextIds: ['context-a'] }}
      protocolsById={new Map([deg, unknownRankingUniverse].map((item) => [item.protocol_id, item]))}
      contextsById={new Map([['context-a', context('context-a', 'protocol-deg')]])}
      evidenceById={new Map()}
    />)

    expect(html).toContain(
      'Differentially expressed genes (DEGs) · 20 · Ranked by statistical significance · Within 2,000 HVGs (control variance)',
    )
    expect(html).toContain('observed perturbation-versus-control Scanpy default t-test ranking')
    expect(html).toContain('<summary>DE selection details</summary>')
    expect(html).toContain('Differentially expressed genes (DEGs) · Ranked by effect size · Within 5,000 HVGs')
    expect(html).not.toContain('Within 5,000 HVGs (unknown)')
    expect(html).not.toContain('<dt>Feature selection</dt>')
    expect(html).not.toContain('<dt>Feature ranking</dt>')
    expect(html).not.toContain('Feature-selection DE definition')

    const featureSetIndex = html.indexOf('<dt>Feature set</dt>')
    const deDetailsIndex = html.indexOf('<summary>DE selection details</summary>')
    const targetPolicyIndex = html.indexOf('<dt>Target-gene policy</dt>')
    expect(featureSetIndex).toBeLessThan(deDetailsIndex)
    expect(deDetailsIndex).toBeLessThan(targetPolicyIndex)
  })

  it('renders representation steps without raw identifiers or JSON fragments', () => {
    const protocolA = protocol('protocol-a', 'Sinkhorn divergence', '')
    const representation = JSON.stringify({
      input_state: { population: 'SC', space: 'GEX', expression_scale: 'counts' },
      steps: [
        {
          operation: 'normalize_counts', method: 'total_count',
          target: { strategy: 'fixed', value: 10000 }, evidence: ['preprocessing'],
        },
        { operation: 'log_transform', base: 'e', pseudocount: 1, evidence: ['preprocessing'] },
        { operation: 'embed', target_space: 'PCA', method: 'reference-fitted PCA, 50 components' },
      ],
      output: { population: 'SC', space: 'PCA' },
      details: 'library-size-10000 + log1p + 8192 HVGs',
    })
    protocolA.observed_representation = representation
    protocolA.predicted_representation = representation

    const html = renderToStaticMarkup(<CellDetails
      cell={{ ...cell, protocolIds: ['protocol-a'], contextIds: ['context-a'] }}
      protocolsById={new Map([[protocolA.protocol_id, protocolA]])}
      contextsById={new Map([['context-a', context('context-a', 'protocol-a')]])}
      evidenceById={new Map()}
    />)

    expect(html).toContain('Method</span><span>Total count')
    expect(html).toContain('Fixed at 10,000 counts per cell')
    expect(html).toContain('Natural logarithm (e)')
    expect(html).toContain('Counts were normalized to 10,000 per cell and transformed with log(1 + x); 8,192 highly variable genes were retained.')
    expect(html).not.toContain('{&quot;strategy&quot;')
    expect(html).not.toContain('total_count')
    expect(html).not.toContain('library-size-10000 + log1p')
  })

  it('shows Centering as No when uncentered while preserving the reference population and details', () => {
    const protocolA = protocol('protocol-a', 'Wilcoxon overlap', '')
    protocolA.population = 'DE'
    protocolA.centering = 'uncentered'
    protocolA.reference_population = 'control'
    protocolA.reference_details = 'Non-targeting control cells'

    const html = renderToStaticMarkup(<CellDetails
      cell={{ ...cell, protocolIds: ['protocol-a'], contextIds: ['context-a'] }}
      protocolsById={new Map([[protocolA.protocol_id, protocolA]])}
      contextsById={new Map([['context-a', context('context-a', 'protocol-a')]])}
      evidenceById={new Map()}
    />)

    expect(html).toContain('<dt>Centering</dt><dd>No</dd>')
    expect(html).toContain('<dt>Reference population</dt><dd>Control population</dd>')
    expect(html).toContain('<dt>Reference details</dt><dd>Non-targeting control cells</dd>')
  })

  it('renders only the compact target-gene policy label without audit metadata or details', () => {
    const resolved = protocol('protocol-a', 'Resolved metric', '')
    resolved.target_gene_policy = 'exclude_own_target'
    resolved.target_policy_details = 'Query target removed before top-20 DEG selection.'
    resolved.target_policy_confidence = 'code_backed'

    const unspecified = protocol('protocol-b', 'Unspecified metric', '')
    unspecified.target_gene_policy = 'unspecified'
    unspecified.target_policy_details = 'The available sources identify the comparison feature construction but do not resolve a target-specific inclusion or exclusion operation.'
    unspecified.target_policy_confidence = 'uncertain'
    unspecified.target_policy_unresolved_reason = 'No pinned implementation or primary-source statement establishes target handling.'

    const notApplicable = protocol('protocol-c', 'Chemical metric', '')
    notApplicable.target_gene_policy = 'not_applicable'
    notApplicable.target_policy_details = 'No evaluated context in this protocol has a gene perturbation target.'
    notApplicable.target_policy_confidence = 'explicit'

    const html = renderToStaticMarkup(<CellDetails
      cell={{ ...cell, protocolIds: ['protocol-a', 'protocol-b', 'protocol-c'], contextIds: ['context-a'] }}
      protocolsById={new Map([resolved, unspecified, notApplicable].map((item) => [item.protocol_id, item]))}
      contextsById={new Map([['context-a', context('context-a', 'protocol-a')]])}
      evidenceById={new Map()}
    />)

    expect(html).toContain('<dt>Target-gene policy</dt><dd>Own target excluded</dd>')
    expect(html).toContain('<dt>Target-gene policy</dt><dd>Unspecified</dd>')
    expect(html).toContain('<dt>Target-gene policy</dt><dd>No gene target applies</dd>')
    expect(html).not.toContain('Target-policy details')
    expect(html).not.toContain('Query target removed before top-20 DEG selection.')
    expect(html).not.toContain('Unresolved target handling')
    expect(html).not.toContain('No pinned implementation or primary-source statement')
    expect(html).not.toContain('The available sources identify the comparison feature construction')
    expect(html).not.toContain('No evaluated context in this protocol has a gene perturbation target.')
    expect(html).not.toContain('Unspecified · uncertain')
    expect(html).not.toContain('Own target excluded · code_backed')
  })

  it('renders human-readable target-gene exclusion timing and backfill without raw tokens', () => {
    const beforeBackfill = protocol('protocol-a', 'Before metric', '')
    beforeBackfill.target_gene_policy = 'exclude_own_target'
    beforeBackfill.target_policy_exclusion_stage = 'before_feature_selection'
    beforeBackfill.target_policy_backfill = 'yes'

    const afterNoBackfill = protocol('protocol-b', 'After metric', '')
    afterNoBackfill.target_gene_policy = 'exclude_own_target'
    afterNoBackfill.target_policy_exclusion_stage = 'after_feature_selection'
    afterNoBackfill.target_policy_backfill = 'no'

    const allGenes = protocol('protocol-c', 'All-genes metric', '')
    allGenes.target_gene_policy = 'exclude_own_target'
    allGenes.target_policy_exclusion_stage = 'not_applicable'
    allGenes.target_policy_backfill = 'not_applicable'

    const html = renderToStaticMarkup(<CellDetails
      cell={{ ...cell, protocolIds: ['protocol-a', 'protocol-b', 'protocol-c'], contextIds: ['context-a'] }}
      protocolsById={new Map([beforeBackfill, afterNoBackfill, allGenes].map((item) => [item.protocol_id, item]))}
      contextsById={new Map([['context-a', context('context-a', 'protocol-a')]])}
      evidenceById={new Map()}
    />)

    expect(html).toContain(
      '<dt>Target-gene policy</dt><dd>Own target excluded · Excluded before feature selection · Backfilled to preserve K</dd>',
    )
    expect(html).toContain(
      '<dt>Target-gene policy</dt><dd>Own target excluded · Excluded after feature selection · No backfill (panel shrinks)</dd>',
    )
    expect(html).toContain('<dt>Target-gene policy</dt><dd>Own target excluded</dd>')
    expect(html).not.toContain('before_feature_selection')
    expect(html).not.toContain('after_feature_selection')
    expect(html).not.toContain('not_applicable')
  })
})
