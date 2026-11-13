import { formatToken, paperLabel, ROLE_LABELS, splitIds } from './model'
import type { Evidence, MatrixCell, Paper, Protocol, ProtocolContext } from './types'
import type { Hover } from './ui-types'

const CONFIDENCE_LABELS: Record<string, string> = {
  explicit: 'Evidence: explicitly reported',
  code_backed: 'Evidence: code-backed',
  inferred: 'Evidence: curator inference',
  uncertain: 'Evidence: uncertain',
}

function confidenceLabel(value: string) {
  return CONFIDENCE_LABELS[value] ?? `Evidence: ${formatToken(value)}`
}

export function PaperDetails({ paper, visibleCount }: { paper: Paper; visibleCount: number }) {
  return (
    <div className="details-content">
      <p className="detail-type">{ROLE_LABELS[paper.publication_role]}</p>
      <h2>{paper.title}</h2>
      <p className="authors">{paper.authors_display || 'Authorship not recorded'}</p>
      <dl className="metadata-list">
        <div><dt>Date</dt><dd>{paper.date || 'Not recorded'}</dd></div>
        <div><dt>Venue</dt><dd>{paper.venue || formatToken(paper.item_type)}</dd></div>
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
  const evidenceIds = new Set<string>()
  protocols.forEach((protocol) => splitIds(protocol.evidence_ids).forEach((id) => evidenceIds.add(id)))
  contexts.forEach((context) => splitIds(context.evidence_ids).forEach((id) => evidenceIds.add(id)))
  const evidence = [...evidenceIds].map((id) => evidenceById.get(id)).filter(Boolean) as Evidence[]
  return (
    <div className="details-content">
      <p className="detail-type">Evaluation protocol</p>
      <h2>{cell.wideProtocolId}</h2>
      {paper ? <p className="paper-reference">{paperLabel(paper)} · {paper.title}</p> : null}
      <div className="status-row">
        {[...new Set(protocols.map((item) => item.confidence).filter(Boolean))]
          .map((status) => <span key={status}>{confidenceLabel(status)}</span>)}
      </div>
      <section>
        <h3>Atomic protocols ({protocols.length})</h3>
        {protocols.map((protocol) => (
          <article className="atomic-protocol" key={protocol.protocol_id}>
            <h4>{protocol.metric_reported || protocol.metric_canonical}</h4>
            <dl className="compact-list">
              <div><dt>Canonical metric</dt><dd>{protocol.metric_canonical}</dd></div>
              <div><dt>Representation</dt><dd>{protocol.population}</dd></div>
              <div><dt>Centering</dt><dd>{protocol.centering}</dd></div>
              <div><dt>Reference</dt><dd>{protocol.reference_basis || 'none'}</dd></div>
              <div><dt>Features</dt><dd>{protocol.feature_set}{protocol.feature_k ? ` · K=${protocol.feature_k}` : ''}</dd></div>
              <div><dt>Space</dt><dd>{protocol.space}{protocol.space_method ? ` · ${protocol.space_method}` : ''}</dd></div>
              <div><dt>Weighting</dt><dd>{protocol.weighting}{protocol.weight_source ? ` · ${protocol.weight_source}` : ''}</dd></div>
              <div><dt>Post-metric</dt><dd>{protocol.post_metric_summary || protocol.post_metric_status}</dd></div>
            </dl>
            {protocol.details ? <p>{protocol.details}</p> : null}
          </article>
        ))}
      </section>
      <section>
        <h3>Evidence ({evidence.length})</h3>
        {evidence.map((item) => <EvidenceCard evidence={item} key={item.evidence_id} />)}
      </section>
    </div>
  )
}

function EvidenceCard({ evidence }: { evidence: Evidence }) {
  const link = evidence.permalink || evidence.source_url
  return (
    <article className="evidence-card">
      <header><span>{formatToken(evidence.source_type)}</span><strong>{evidence.locator || evidence.file_path}</strong></header>
      <blockquote>{evidence.excerpt}</blockquote>
      {evidence.interpretation ? <p><strong>Interpretation.</strong> {evidence.interpretation}</p> : null}
      {link ? <a href={link} target="_blank" rel="noreferrer">Open public evidence ↗</a> : null}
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
  const sourceTypes = [...new Set([...evidenceIds].map((id) => evidenceById.get(id)?.source_type).filter(Boolean))]
  const confidence = [...new Set(protocols.map((item) => item.confidence).filter(Boolean))]
  return (
    <div className="hover-card" style={{ left: hover.x, top: hover.y }}>
      <p className="hover-kicker">{hover.protocol.metricGroup}</p>
      <h3>{hover.cell.wideProtocolId}</h3>
      <p>{protocols.length} atomic protocol{protocols.length === 1 ? '' : 's'} · {sourceTypes.join(' + ') || 'evidence linked'}</p>
      <footer>{confidence.join(', ') || 'confidence not recorded'} · click for evidence</footer>
    </div>
  )
}

