import { useMemo, useState } from 'react'
import {
  contextHasIntervention, formatToken, interventionCompositionKeys, interventionLabel,
  ROLE_LABELS, ROLE_SINGULAR_LABELS, TARGET_CONTEXT_ORDER, taskKey, targetContextDataLabel,
  visiblePublicationRole, type VisiblePublicationRole,
} from './model'
import type { AtlasData, Paper, ProtocolContext } from './types'
import { useAtlasData } from './useAtlasData'

function paperContexts(data: AtlasData) {
  const result = new Map<string, ProtocolContext[]>()
  for (const context of data.contexts) {
    const values = result.get(context.paper) ?? []
    values.push(context)
    result.set(context.paper, values)
  }
  return result
}

function PaperCard({ paper, contexts, datasetNames }: { paper: Paper; contexts: ProtocolContext[]; datasetNames: Map<string, string> }) {
  const datasets = [...new Set(contexts.map((context) => context.dataset))]
  const tasks = [...new Set(contexts.map(taskKey))]
  return (
    <article className="paper-card">
      <div className="paper-card-meta"><span>{ROLE_SINGULAR_LABELS[paper.publication_role]}</span><span>{paper.year ?? 'Undated'}</span></div>
      <h2><a href={`#/papers/${encodeURIComponent(paper.paper)}`}>{paper.title}</a></h2>
      <p className="paper-authors">{paper.authors_display || 'Authorship not recorded'}</p>
      {paper.publication_role === 'model_release' ? <p>Public model release · {formatToken(paper.curation_status)}</p> : null}
      <dl><div><dt>Datasets</dt><dd>{datasets.length}</dd></div><div><dt>Prediction tasks</dt><dd>{tasks.length}</dd></div></dl>
      <div className="tag-list" aria-label="Datasets">{datasets.slice(0, 4).map((dataset) => <span key={dataset}>{datasetNames.get(dataset) ?? formatToken(dataset)}</span>)}{datasets.length > 4 ? <span>+{datasets.length - 4}</span> : null}</div>
    </article>
  )
}

export function PapersPage() {
  const { data, error } = useAtlasData()
  const [role, setRole] = useState<'all' | VisiblePublicationRole>('all')
  const [dataset, setDataset] = useState('all')
  const [intervention, setIntervention] = useState('all')
  const [targetContextData, setTargetContextData] = useState('all')
  const [year, setYear] = useState('all')
  const [query, setQuery] = useState('')
  const contextsByPaper = useMemo(() => data ? paperContexts(data) : new Map<string, ProtocolContext[]>(), [data])
  const datasetNames = useMemo(() => new Map(data?.datasets.map((item) => [item.id, item.name]) ?? []), [data])
  const options = useMemo(() => {
    const contexts = data?.contexts ?? []
    return {
      datasets: [...new Set(contexts.map((item) => item.dataset))].sort((a, b) => (datasetNames.get(a) ?? a).localeCompare(datasetNames.get(b) ?? b)),
      interventions: [...new Set(contexts.flatMap(interventionCompositionKeys))]
        .sort((a, b) => interventionLabel(a).localeCompare(interventionLabel(b))),
      targetContextData: [...new Set(contexts.map((item) => item.target_context_data))]
        .sort((left, right) => {
          const leftIndex = TARGET_CONTEXT_ORDER.indexOf(left as (typeof TARGET_CONTEXT_ORDER)[number])
          const rightIndex = TARGET_CONTEXT_ORDER.indexOf(right as (typeof TARGET_CONTEXT_ORDER)[number])
          return (leftIndex === -1 ? 99 : leftIndex) - (rightIndex === -1 ? 99 : rightIndex) || left.localeCompare(right)
        }),
      years: [...new Set((data?.papers ?? []).map((item) => item.year).filter(Boolean) as number[])].sort((a, b) => b - a),
    }
  }, [data, datasetNames])
  const papers = useMemo(() => {
    const term = query.trim().toLowerCase()
    return (data?.papers ?? []).filter((paper) => {
      const contexts = contextsByPaper.get(paper.paper) ?? []
      return (role === 'all' || visiblePublicationRole(paper.publication_role) === role)
        && (dataset === 'all' || contexts.some((item) => item.dataset === dataset))
        && (intervention === 'all' || contexts.some((item) => contextHasIntervention(item, intervention)))
        && (targetContextData === 'all' || contexts.some((item) => item.target_context_data === targetContextData))
        && (year === 'all' || paper.year === Number(year))
        && (!term || `${paper.title} ${paper.authors_display} ${paper.citekey}`.toLowerCase().includes(term))
    }).sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title))
  }, [data, contextsByPaper, role, dataset, intervention, targetContextData, year, query])
  if (error) return <div className="state-message"><h1>Could not load sources</h1><p>{error}</p></div>
  if (!data) return <div className="state-message"><p>Loading curated sources…</p></div>
  return (
    <div className="catalogue-page page-width">
      <header className="page-hero compact"><p className="page-kicker">Sources</p><h1>Browse the evaluation evidence</h1><p>Filter model papers, public model releases, benchmark papers, and community challenges by their curated evaluation contexts.</p></header>
      <section className="catalogue-filters" aria-label="Source filters">
        <label className="search-field wide"><span>Search sources</span><input type="search" placeholder="Title, author, or citekey…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label><span>Publication role</span><select value={role} onChange={(event) => setRole(event.target.value as typeof role)}><option value="all">All roles</option><option value="model_paper">{ROLE_LABELS.model_paper}</option><option value="benchmark_paper">{ROLE_LABELS.benchmark_paper}</option><option value="competition">{ROLE_LABELS.competition}</option></select></label>
        <label><span>Dataset</span><select value={dataset} onChange={(event) => setDataset(event.target.value)}><option value="all">All datasets</option>{options.datasets.map((value) => <option key={value} value={value}>{datasetNames.get(value) ?? formatToken(value)}</option>)}</select></label>
        <label><span>Intervention</span><select value={intervention} onChange={(event) => setIntervention(event.target.value)}><option value="all">All interventions</option>{options.interventions.map((value) => <option key={value} value={value}>{interventionLabel(value)}</option>)}</select></label>
        <label><span>Target-context data</span><select value={targetContextData} onChange={(event) => setTargetContextData(event.target.value)}><option value="all">All target-context data</option>{options.targetContextData.map((value) => <option key={value} value={value}>{targetContextDataLabel(value)}</option>)}</select></label>
        <label><span>Year</span><select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">All years</option>{options.years.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      </section>
      <div className="catalogue-result-heading"><p><strong>{papers.length}</strong> of {data.papers.length} sources</p><button type="button" onClick={() => { setRole('all'); setDataset('all'); setIntervention('all'); setTargetContextData('all'); setYear('all'); setQuery('') }}>Clear filters</button></div>
      <section className="paper-grid" aria-live="polite">{papers.map((paper) => <PaperCard key={paper.paper} paper={paper} contexts={contextsByPaper.get(paper.paper) ?? []} datasetNames={datasetNames} />)}</section>
    </div>
  )
}
