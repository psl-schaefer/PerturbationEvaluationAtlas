import {
  displayToken, formatToken, itemTypeLabel, paperLabel, protocolValueLabel, ROLE_LABELS,
  splitIds, wideProtocolTitle,
} from './model'
import type { Evidence, MatrixCell, Paper, Protocol, ProtocolContext } from './types'
import type { Hover } from './ui-types'

type JsonObject = Record<string, unknown>

function parsed(value: string): JsonObject | null {
  if (!value) return null
  try { return JSON.parse(value) as JsonObject } catch { return null }
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'Not specified'
  if (Array.isArray(value)) return value.map(displayValue).join(', ')
  if (typeof value === 'object') {
    return Object.entries(value as JsonObject)
      .map(([key, item]) => `${displayToken(key)}: ${displayValue(item)}`)
      .join(' · ')
  }
  if (typeof value === 'number') return value.toLocaleString('en-US')
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  const text = String(value)
  if (/^[A-Za-z0-9_-]+$/.test(text)) return displayToken(text)
  return text
}

function representationFieldValue(key: string, value: unknown): string {
  if (key === 'target' && value && typeof value === 'object' && !Array.isArray(value)) {
    const target = value as JsonObject
    if (target.strategy === 'fixed' && typeof target.value === 'number') {
      return `Fixed at ${target.value.toLocaleString('en-US')} counts per cell`
    }
  }
  if (key === 'base' && value === 'e') return 'Natural logarithm (e)'
  return displayValue(value)
}

function representationDetails(value: unknown): string {
  if (typeof value === 'string') {
    const normalizedLog = value.match(/^library-size-(\d+)\s*\+\s*log1p(?:\s*\+\s*(\d+)\s+HVGs?)?$/i)
    if (normalizedLog) {
      const [, librarySize, hvgCount] = normalizedLog
      const base = `Counts were normalized to ${Number(librarySize).toLocaleString('en-US')} per cell and transformed with log(1 + x)`
      return hvgCount
        ? `${base}; ${Number(hvgCount).toLocaleString('en-US')} highly variable genes were retained.`
        : `${base}.`
    }
  }
  return displayValue(value)
}

function formatFeatureCount(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return /^\d+$/.test(trimmed) ? Number(trimmed).toLocaleString('en-US') : trimmed
}

function featureRankingSummary(value: string): string {
  if (!value) return ''
  if (value === 'other') return 'Other ranking criterion'
  return `Ranked by ${protocolValueLabel('featureRanking', value).toLowerCase()}`
}

function featureUniverseSummary(protocol: Protocol): string {
  if (!protocol.feature_universe_set) return ''
  const setLabels: Record<string, string> = {
    HVG: 'HVGs',
    HEG: 'HEGs',
    DEG: 'DEGs',
  }
  const setLabel = setLabels[protocol.feature_universe_set]
    ?? protocolValueLabel('featureSet', protocol.feature_universe_set).toLowerCase()
  const count = formatFeatureCount(protocol.feature_universe_k)
  const base = count ? `Within ${count} ${setLabel}` : `Within ${setLabel}`
  const ranking = protocol.feature_universe_ranking
  if (ranking && ranking !== 'unknown' && ranking !== 'other') {
    return `${base} (${displayToken(ranking).toLowerCase()})`
  }
  return base
}

function featureSetSummary(protocol: Protocol): string {
  return [
    protocolValueLabel('featureSet', protocol.feature_set),
    formatFeatureCount(protocol.feature_k),
    featureRankingSummary(protocol.feature_ranking_basis),
    featureUniverseSummary(protocol),
  ].filter(Boolean).join(' · ')
}

function targetPolicySummary(protocol: Protocol): string {
  const parts = [protocolValueLabel('targetPolicy', protocol.target_gene_policy)]
  const stage = protocol.target_policy_exclusion_stage?.trim() ?? ''
  const backfill = protocol.target_policy_backfill?.trim() ?? ''
  if (stage && stage !== 'not_applicable') {
    parts.push(protocolValueLabel('targetExclusionStage', stage))
  }
  if (backfill && backfill !== 'not_applicable') {
    parts.push(protocolValueLabel('targetPolicyBackfill', backfill))
  }
  return parts.join(' · ')
}

const CONFIDENCE_LABELS: Record<string, string> = {
  explicit: 'Evidence: explicitly reported',
  code_backed: 'Evidence: code-backed',
  inferred: 'Evidence: curator inference',
  uncertain: 'Evidence: uncertain',
}

function confidenceLabel(value: string) {
  return CONFIDENCE_LABELS[value] ?? `Evidence: ${formatToken(value)}`
}

function evidencePresentation(sourceType: string) {
  if (sourceType === 'paper') return { kind: 'paper', label: 'Paper' }
  if (sourceType === 'supplement') return { kind: 'supplement', label: 'Supplement' }
  if (sourceType === 'source_data') return { kind: 'source-data', label: 'Source data' }
  if (sourceType === 'project_documentation' || sourceType === 'documentation') {
    return { kind: 'documentation', label: 'Documentation' }
  }
  if (sourceType === 'code') return { kind: 'code', label: 'Code' }
  return { kind: 'other', label: formatToken(sourceType || 'Other evidence') }
}

export function PaperDetails({ paper, visibleCount }: { paper: Paper; visibleCount: number }) {
  return (
    <div className="details-content">
      <p className="detail-type">{ROLE_LABELS[paper.publication_role]}</p>
      <h2>{paper.title}</h2>
      <p className="authors">{paper.authors_display || 'Authorship not recorded'}</p>
      <dl className="metadata-list">
        <div><dt>Date</dt><dd>{paper.date || 'Not recorded'}</dd></div>
        <div><dt>Venue</dt><dd>{paper.venue || itemTypeLabel(paper.item_type)}</dd></div>
        <div><dt>Visible protocols</dt><dd>{visibleCount}</dd></div>
        {paper.citation_count !== null ? (
          <div><dt>Citations</dt><dd>{paper.citation_count} · {paper.citation_source}</dd></div>
        ) : null}
      </dl>
      {paper.notes.length ? (
        <div className="paper-notes">{paper.notes.map((note) => <p key={note}>{note}</p>)}</div>
      ) : null}
      <div className="source-links">
        {paper.doi ? <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer">DOI</a> : null}
        {paper.url ? <a href={paper.url} target="_blank" rel="noreferrer">Source</a> : null}
        {paper.repository_url ? <a href={paper.repository_url} target="_blank" rel="noreferrer">Repository</a> : null}
      </div>
    </div>
  )
}

export function CellDetails({
  cell, paper, protocolsById, contextsById, evidenceById,
}: {
  cell: MatrixCell
  paper?: Paper
  protocolsById: Map<string, Protocol>
  contextsById: Map<string, ProtocolContext>
  evidenceById: Map<string, Evidence>
}) {
  const protocols = cell.protocolIds.map((id) => protocolsById.get(id)).filter(Boolean) as Protocol[]
  const contexts = cell.contextIds.map((id) => contextsById.get(id)).filter(Boolean) as ProtocolContext[]
  const contextEvidenceIds = new Set(contexts.flatMap((context) => splitIds(context.evidence_ids)))
  const contextEvidence = [...contextEvidenceIds]
    .map((id) => evidenceById.get(id)).filter(Boolean) as Evidence[]
  const displayTitle = protocols[0] ? wideProtocolTitle(protocols[0]) : formatToken(cell.wideProtocolId)
  return (
    <div className="details-content">
      <p className="detail-type">Evaluation protocol</p>
      <h2>{displayTitle}</h2>
      {paper ? <p className="paper-reference">{paperLabel(paper)} · {paper.title}</p> : null}
      <div className="status-row">
        {[...new Set(protocols.map((item) => item.confidence).filter(Boolean))]
          .map((status) => <span key={status}>{confidenceLabel(status)}</span>)}
      </div>
      <section>
        <h3>Exact implementations ({protocols.length})</h3>
        {protocols.map((protocol) => {
          const evidence = splitIds(protocol.evidence_ids)
            .map((id) => evidenceById.get(id)).filter(Boolean) as Evidence[]
          const observed = parsed(protocol.observed_representation)
          const predicted = parsed(protocol.predicted_representation)
          const sameRepresentation = protocol.observed_representation === protocol.predicted_representation
          const featureDe = parsed(protocol.feature_de_definition)
          const deDefinition = parsed(protocol.de_definition)
          return (
            <article className="atomic-protocol" key={protocol.protocol_id}>
              <p className="reported-metric-label">Reported metric</p>
              <h4>{protocol.metric_reported || 'Not specified'}</h4>
              <dl className="compact-list">
                <div><dt>Canonical metric</dt><dd>{displayToken(protocol.metric_canonical)}</dd></div>
                <div><dt>Representation</dt><dd>{protocolValueLabel('population', protocol.population)}</dd></div>
                <div><dt>Feature space</dt><dd>{protocolValueLabel('space', protocol.space)}</dd></div>
                <div><dt>Centering</dt><dd>{protocol.centering && protocol.centering !== 'uncentered' ? 'Yes' : 'No'}</dd></div>
                <div><dt>Reference population</dt><dd>{protocolValueLabel('referencePopulation', protocol.reference_population || 'none')}</dd></div>
                {protocol.reference_details ? <div><dt>Reference details</dt><dd>{protocol.reference_details}</dd></div> : null}
                <div>
                  <dt>Feature set</dt>
                  <dd>
                    <span className="detail-headline">{featureSetSummary(protocol)}</span>
                    {protocol.feature_details ? <p className="detail-note">{protocol.feature_details}</p> : null}
                  </dd>
                  {featureDe ? (
                    <dd className="detail-full-row">
                      <StructuredDetails title="DE selection details" value={featureDe} />
                    </dd>
                  ) : null}
                </div>
                <div><dt>Target-gene policy</dt><dd>{targetPolicySummary(protocol)}</dd></div>
                <div><dt>Feature weighting</dt><dd>{protocolValueLabel('weighting', protocol.weighting)}{protocol.weight_source ? ` · ${protocolValueLabel('weightSource', protocol.weight_source)}` : ''}</dd></div>
                <div><dt>Evaluated object</dt><dd>{protocolValueLabel('metricFamily', protocol.metric_family)}</dd></div>
                <div><dt>Evaluation scope</dt><dd>{protocolValueLabel('crossPerturbation', protocol.cross_perturbation_group)}</dd></div>
                <div><dt>Code review</dt><dd>{protocolValueLabel('codeReview', protocol.code_review_outcome)}</dd></div>
              </dl>
              {protocol.details ? <p>{protocol.details}</p> : null}
              {sameRepresentation ? (
                <RepresentationPipeline
                  title="Observed and predicted representation"
                  value={observed}
                  protocol={protocol}
                  evidenceById={evidenceById}
                />
              ) : (
                <div className="representation-pair">
                  <RepresentationPipeline title="Observed representation" value={observed} protocol={protocol} evidenceById={evidenceById} />
                  <RepresentationPipeline title="Predicted representation" value={predicted} protocol={protocol} evidenceById={evidenceById} />
                </div>
              )}
              {deDefinition ? <StructuredDetails title="Evaluated DE definition" value={deDefinition} /> : null}
              {protocol.code_review_details ? (
                <details className="structured-details"><summary>Code review</summary><p>{protocol.code_review_details}</p></details>
              ) : null}
              <section className="linked-evidence" aria-label={`Evidence for ${protocol.metric_reported || protocol.metric_canonical}`}>
                <h5>Linked evidence ({evidence.length})</h5>
                {evidence.map((item) => <EvidenceCard evidence={item} key={item.evidence_id} />)}
              </section>
            </article>
          )
        })}
      </section>
      {contextEvidence.length ? (
        <section className="context-evidence" aria-labelledby="context-evidence-heading">
          <h3 id="context-evidence-heading">Dataset and task evidence ({contextEvidence.length})</h3>
          <p className="section-description">
            Evidence supporting the selected dataset identity and prediction-task context.
          </p>
          {contextEvidence.map((item) => <EvidenceCard evidence={item} key={item.evidence_id} />)}
        </section>
      ) : null}
    </div>
  )
}

function StructuredDetails({ title, value }: { title: string; value: JsonObject }) {
  return (
    <details className="structured-details">
      <summary>{title}</summary>
      <dl className="compact-list">
        {Object.entries(value).map(([key, item]) => (
          <div key={key}><dt>{formatToken(key)}</dt><dd>{displayValue(item)}</dd></div>
        ))}
      </dl>
    </details>
  )
}

function RepresentationPipeline({
  title, value, protocol, evidenceById,
}: {
  title: string
  value: JsonObject | null
  protocol: Protocol
  evidenceById: Map<string, Evidence>
}) {
  if (!value) return null
  const output = (value.output ?? {}) as JsonObject
  const steps = Array.isArray(value.steps) ? value.steps as JsonObject[] : []
  const linkedEvidence = (ids: unknown) => (Array.isArray(ids) ? ids : [])
    .map((id) => evidenceById.get(`${protocol.paper}__${String(id)}`))
    .filter(Boolean) as Evidence[]
  return (
    <details className="representation-pipeline">
      <summary>{title}: {protocolValueLabel('population', String(output.population ?? 'unknown'))} · {protocolValueLabel('space', String(output.space ?? 'unknown'))}</summary>
      {steps.length ? <ol>{steps.map((step, index) => {
        const support = linkedEvidence(step.evidence)
        return (
          <li key={`${String(step.operation)}-${index}`}>
            <strong>{displayToken(String(step.operation ?? `Step ${index + 1}`))}</strong>
            <div className="pipeline-fields">
              {Object.entries(step).filter(([key]) => !['operation', 'evidence'].includes(key)).map(([key, item]) => (
                <div className="pipeline-field" key={key}>
                  <span>{displayToken(key)}</span><span>{representationFieldValue(key, item)}</span>
                </div>
              ))}
            </div>
            {support.length ? <div className="component-evidence">{support.map((item) => (
              <a key={item.evidence_id} href={item.permalink || item.source_url} target="_blank" rel="noreferrer">{evidencePresentation(item.source_type).label}</a>
            ))}</div> : null}
          </li>
        )
      })}</ol> : <p>No intermediate transformation was reported.</p>}
      {value.details ? <p className="pipeline-note">{representationDetails(value.details)}</p> : null}
    </details>
  )
}

function EvidenceCard({ evidence }: { evidence: Evidence }) {
  const link = evidence.permalink || evidence.source_url
  const source = evidencePresentation(evidence.source_type)
  return (
    <article className={`evidence-card evidence-${source.kind}`}>
      <header><span>{source.label}</span><strong>{evidence.locator || evidence.file_path}</strong></header>
      <blockquote>{evidence.excerpt}</blockquote>
      {evidence.interpretation ? <p><strong>Interpretation.</strong> {evidence.interpretation}</p> : null}
      {evidence.source_type === 'code' && evidence.permalink ? (
        <div className="immutable-code-link">
          <a href={evidence.permalink} target="_blank" rel="noreferrer">Immutable code permalink ↗</a>
          {evidence.commit || evidence.file_path ? (
            <code>{[evidence.commit, evidence.file_path].filter(Boolean).join(' · ')}</code>
          ) : null}
        </div>
      ) : link ? <a href={link} target="_blank" rel="noreferrer">Open public evidence ↗</a> : null}
    </article>
  )
}

export function HoverCard({
  hover, protocolsById, evidenceById,
}: {
  hover: Exclude<Hover, null>
  protocolsById: Map<string, Protocol>
  evidenceById: Map<string, Evidence>
}) {
  if (hover.type === 'paper') {
    const paper = hover.paper
    return (
      <div className="hover-card" style={{ left: hover.x, top: hover.y }}>
        <p className="hover-kicker">{ROLE_LABELS[paper.publication_role]}</p>
        <h3>{paper.title}</h3>
        <p>{paper.authors.slice(0, 6).join(', ')}{paper.authors.length > 6 ? ' et al.' : ''}</p>
        <footer>{paper.date || 'Date unavailable'} · {hover.visibleCount} visible protocols</footer>
      </div>
    )
  }
  if (hover.type === 'band') {
    return (
      <div className="hover-card band-hover-card" style={{ left: hover.x, top: hover.y }}>
        <p className="hover-kicker">{hover.label}</p>
        <h3>{hover.value}</h3>
        <p>{hover.description}</p>
        <footer>{hover.columnCount} visible protocol column{hover.columnCount === 1 ? '' : 's'}</footer>
      </div>
    )
  }
  const protocols = hover.cell.protocolIds.map((id) => protocolsById.get(id)).filter(Boolean) as Protocol[]
  const evidenceIds = new Set(protocols.flatMap((item) => splitIds(item.evidence_ids)))
  const sourceTypes = [...new Set([...evidenceIds]
    .map((id) => evidenceById.get(id)?.source_type)
    .filter(Boolean)
    .map((value) => evidencePresentation(String(value)).label.toLowerCase()))]
  const confidence = [...new Set(protocols.map((item) => item.confidence).filter(Boolean))]
  return (
    <div className="hover-card" style={{ left: hover.x, top: hover.y }}>
      <p className="hover-kicker">{hover.protocol.metricFamily}</p>
      <h3>{protocols[0] ? wideProtocolTitle(protocols[0]) : formatToken(hover.cell.wideProtocolId)}</h3>
      <p>{protocols.length} exact implementation{protocols.length === 1 ? '' : 's'} · {sourceTypes.join(' + ') || 'evidence linked'}</p>
      <footer>{confidence.map((item) => confidenceLabel(item).replace(/^Evidence:\s*/, '')).join(', ') || 'Confidence not recorded'} · click for evidence</footer>
    </div>
  )
}

