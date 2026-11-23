import { useEffect } from 'react'
import {
  compareBandValues, formatCoverageNote, formatToken, itemTypeLabel, METRIC_FAMILY_ORDER,
  protocolValueLabel, ROLE_LABELS, taskKey, taskLabel,
} from './model'
import { useAtlasData } from './useAtlasData'

export function PaperDetailPage({ paperId }: { paperId: string }) {
  const { data, error } = useAtlasData()
  const paper = data?.papers.find((item) => item.paper === paperId)
  useEffect(() => {
    if (paper) {
      document.title = `${paper.title} · Sources · Perturbation Evaluation Atlas`
    }
  }, [paper])
  if (error) return <div className="state-message"><h1>Could not load source</h1><p>{error}</p></div>
  if (!data) return <div className="state-message"><p>Loading source…</p></div>
  if (!paper) return <div className="state-message"><h1>Source not found</h1><p><a href="#/papers">Return to the source catalogue</a></p></div>
  const contexts = data.contexts.filter((item) => item.paper === paper.paper)
  const protocols = data.protocols.filter((item) => item.paper === paper.paper)
  const datasetNames = new Map(data.datasets.map((item) => [item.id, item.name]))
  const familyIndex = new Map(METRIC_FAMILY_ORDER.map((value, index) => [value, index]))
  const datasets = [...new Set(contexts.map((item) => item.dataset))]
    .sort((left, right) => (datasetNames.get(left) ?? formatToken(left)).localeCompare(datasetNames.get(right) ?? formatToken(right)))
  const tasks = [...new Set(contexts.map(taskKey))]
    .sort((left, right) => taskLabel(left).localeCompare(taskLabel(right)))
  const metricFamilies = [...new Set(protocols.map((item) => item.metric_family).filter(Boolean))]
    .sort((left, right) => {
      const leftLabel = protocolValueLabel('metricFamily', left)
      const rightLabel = protocolValueLabel('metricFamily', right)
      return (familyIndex.get(leftLabel) ?? 99) - (familyIndex.get(rightLabel) ?? 99) || leftLabel.localeCompare(rightLabel)
    })
  const representations = [...new Set(protocols.map((item) => item.population).filter(Boolean))]
    .sort((left, right) => compareBandValues('population', left, right))
  const coverage = [...new Set(protocols.map((item) => item.coverage).filter(Boolean))]
  return (
    <article className="paper-detail page-width">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="#/papers">Sources</a><span>/</span><span>{paper.citekey}</span></nav>
      <header>
        <p className="page-kicker">{ROLE_LABELS[paper.publication_role].replace(/s$/, '')}</p>
        <h1>{paper.title}</h1>
        <p className="paper-detail-authors">{paper.authors_display || 'Authorship not recorded'}</p>
        <div className="source-links prominent">
          {paper.doi ? <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer">Open DOI</a> : null}
          {paper.url ? <a href={paper.url} target="_blank" rel="noreferrer">Open source</a> : null}
          {paper.repository_url ? <a href={paper.repository_url} target="_blank" rel="noreferrer">Open repository</a> : null}
        </div>
      </header>
      <section className="paper-detail-summary">
        <div><strong>{protocols.length}</strong><span>atomic protocols</span></div>
        <div><strong>{contexts.length}</strong><span>evaluation contexts</span></div>
        <div><strong>{datasets.length}</strong><span>datasets</span></div>
        <div><strong>{tasks.length}</strong><span>prediction tasks</span></div>
      </section>
      {paper.publication_role === 'model_release' ? <p className="collection-notice"><strong>Pre-publication model release.</strong> This source is searchable now, but it has no matrix cells until a manuscript or official model score artifact supports exact evaluation protocols. {paper.availability_note}</p> : null}
      <div className="paper-detail-grid">
        <section><h2>Study scope</h2><dl className="detail-list"><div><dt>Publication role</dt><dd>{ROLE_LABELS[paper.publication_role].replace(/s$/, '')}</dd></div><div><dt>Published</dt><dd>{paper.date || paper.year || 'Not recorded'}</dd></div><div><dt>Venue</dt><dd>{paper.venue || itemTypeLabel(paper.item_type)}</dd></div><div><dt>Citekey</dt><dd><code>{paper.citekey}</code></dd></div>{paper.curation_status ? <div><dt>Curation status</dt><dd>{formatToken(paper.curation_status)}</dd></div> : null}{paper.software_version ? <div><dt>Software</dt><dd>v{paper.software_version} · {paper.software_license}</dd></div> : null}{paper.review_trigger ? <div><dt>Review trigger</dt><dd>{paper.review_trigger}</dd></div> : null}</dl></section>
        <section><h2>Evaluation components</h2><h3>Evaluated objects</h3><div className="tag-list">{metricFamilies.map((value) => <span key={value}>{protocolValueLabel('metricFamily', value)}</span>)}</div><h3>Representations</h3><div className="tag-list">{representations.map((value) => <span key={value}>{protocolValueLabel('population', value)}</span>)}</div></section>
        <section><h2>Datasets</h2><ul className="plain-list">{datasets.map((value) => <li key={value}>{datasetNames.get(value) ?? formatToken(value)}</li>)}</ul></section>
        <section><h2>Evaluation settings</h2><ul className="plain-list">{tasks.map((value) => <li key={value}>{taskLabel(value)}</li>)}</ul></section>
      </div>
      {coverage.length ? <details className="expert-details"><summary>Curated coverage and technical scope</summary>{coverage.map((value) => <p key={value}>{formatCoverageNote(value)}</p>)}<p>Open this source in the <a href="#/atlas">Evaluation Atlas</a> to inspect individual protocol and evidence records.</p></details> : null}
    </article>
  )
}
