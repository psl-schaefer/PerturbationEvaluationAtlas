import { useEffect, useMemo, useState } from 'react'
import { loadAtlasData } from './data'
import { CellDetails, HoverCard, PaperDetails } from './Details'
import { Matrix } from './Matrix'
import {
  availableTaskKeys, buildCells, DEFAULT_REPORTING_TIER, eligibleDatasets, ROLE_LABELS,
  ROLE_ORDER, sortPapers, sortWideProtocols, taskKey, taskLabel, tierMatches, wideProtocol,
} from './model'
import type {
  AtlasData, PublicationRole, ReportingTier, WideProtocol,
} from './types'
import type { Hover, Selection } from './ui-types'

const DEFAULT_DATASET = 'replogle2022_k562_essential'
const DEFAULT_TASK = 'single_gene::unseen_perturbation'
const DEFAULT_YEAR_TO = new Date().getFullYear()

type ProtocolFilterKey =
  | 'metricFamily' | 'metric' | 'population' | 'referencePopulation'
  | 'featureSet' | 'size' | 'space' | 'weighting' | 'deObject' | 'crossPerturbation'
type ProtocolFilters = Record<ProtocolFilterKey, Set<string>>
type EvaluationScope = 'all' | 'per-condition' | 'cross-perturbation'
type ColumnOrder = 'metric-first' | 'representation-first'

function emptyFilters(): ProtocolFilters {
  return {
    metricFamily: new Set(), metric: new Set(), population: new Set(),
    referencePopulation: new Set(), featureSet: new Set(), size: new Set(),
    space: new Set(), weighting: new Set(), deObject: new Set(), crossPerturbation: new Set(),
  }
}

const FILTER_LABELS: Record<ProtocolFilterKey, string> = {
  metricFamily: 'Evaluated object', metric: 'Metric', population: 'Representation',
  referencePopulation: 'Reference population', featureSet: 'Feature set',
  size: 'Size (K)', space: 'Space', weighting: 'Weighting',
  deObject: 'DE object', crossPerturbation: 'Cross-perturbation',
}
const PRIMARY_PROTOCOL_FILTERS: ProtocolFilterKey[] = ['metricFamily', 'metric', 'deObject']
const SECONDARY_PROTOCOL_FILTERS: ProtocolFilterKey[] = [
  'population', 'referencePopulation', 'featureSet', 'size', 'space', 'weighting',
  'crossPerturbation',
]

function MultiFilter({
  filterKey, values, selected, onChange,
}: {
  filterKey: ProtocolFilterKey
  values: string[]
  selected: Set<string>
  onChange: (key: ProtocolFilterKey, value: string) => void
}) {
  if (values.length < 2) return null
  return (
    <details className="filter-menu">
      <summary>{FILTER_LABELS[filterKey]}{selected.size ? <span>{selected.size}</span> : null}</summary>
      <div className="filter-popover">
        {values.map((value) => (
          <label key={value}>
            <input
              type="checkbox"
              aria-label={`${FILTER_LABELS[filterKey]}: ${value}`}
              checked={selected.has(value)}
              onChange={() => onChange(filterKey, value)}
            />
            {value}
          </label>
        ))}
      </div>
    </details>
  )
}

export function AtlasPage() {
  const [data, setData] = useState<AtlasData | null>(null)
  const [error, setError] = useState('')
  const [dataset, setDataset] = useState(DEFAULT_DATASET)
  const [task, setTask] = useState(DEFAULT_TASK)
  const [tier, setTier] = useState<ReportingTier>(DEFAULT_REPORTING_TIER)
  const [evaluationScope, setEvaluationScope] = useState<EvaluationScope>('per-condition')
  const [columnOrder, setColumnOrder] = useState<ColumnOrder>('metric-first')
  const [roles, setRoles] = useState<Set<PublicationRole>>(new Set(ROLE_ORDER))
  const [yearFrom, setYearFrom] = useState(2019)
  const [yearTo, setYearTo] = useState(DEFAULT_YEAR_TO)
  const [protocolFilters, setProtocolFilters] = useState<ProtocolFilters>(emptyFilters)
  const [selection, setSelection] = useState<Selection>(null)
  const [hover, setHover] = useState<Hover>(null)

  useEffect(() => {
    loadAtlasData().then(setData).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }, [])

  const protocolsById = useMemo(
    () => new Map(data?.protocols.map((value) => [value.protocol_id, value]) ?? []), [data],
  )
  const contextsById = useMemo(
    () => new Map(data?.contexts.map((value) => [value.protocol_context_id, value]) ?? []), [data],
  )
  const papersById = useMemo(
    () => new Map(data?.papers.map((value) => [value.paper, value]) ?? []), [data],
  )
  const evidenceById = useMemo(
    () => new Map(data?.evidence.map((value) => [value.evidence_id, value]) ?? []), [data],
  )

  const datasetOptions = useMemo(() => {
    if (!data) return []
    return eligibleDatasets(data.datasets, data.contexts, protocolsById)
  }, [data, protocolsById])
  const canonicalDatasetOptions = datasetOptions.filter((item) => item.record_kind === 'dataset')
  const collectionOptions = datasetOptions.filter((item) => item.record_kind === 'collection')
  const selectedDataset = datasetOptions.find((item) => item.id === dataset)
  const taskOptions = useMemo(() => {
    if (!data) return []
    return availableTaskKeys(data.contexts, dataset, protocolsById)
  }, [data, dataset, protocolsById])

  const effectiveTask = taskOptions.includes(task) ? task : (taskOptions[0] ?? task)

  const contextRows = useMemo(() => {
    if (!data) return []
    return data.contexts.filter((context) =>
      context.dataset === dataset && taskKey(context) === effectiveTask && tierMatches(context.reporting_tier, tier),
    )
  }, [data, dataset, effectiveTask, tier])

  const allContextProtocols = useMemo(() => {
    const values = new Map<string, WideProtocol>()
    for (const context of contextRows) {
      const protocol = protocolsById.get(context.protocol_id)
      if (!protocol?.matrix_column) continue
      const wide = wideProtocol(protocol)
      if (evaluationScope === 'per-condition' && wide.crossPerturbation !== 'Per condition') continue
      if (evaluationScope === 'cross-perturbation' && wide.crossPerturbation === 'Per condition') continue
      values.set(wide.id, wide)
    }
    return [...values.values()]
  }, [contextRows, protocolsById, evaluationScope])

  const protocolFilterValues = useMemo(() => {
    const output = {} as Record<ProtocolFilterKey, string[]>
    for (const key of Object.keys(FILTER_LABELS) as ProtocolFilterKey[]) {
      output[key] = [...new Set(allContextProtocols.map((item) => item[key]))].sort()
    }
    return output
  }, [allContextProtocols])

  const filteredProtocolIds = useMemo(() => new Set(
    allContextProtocols.filter((protocol) =>
      (Object.keys(protocolFilters) as ProtocolFilterKey[]).every((key) =>
        protocolFilters[key].size === 0 || protocolFilters[key].has(protocol[key]),
      ),
    ).map((protocol) => protocol.id),
  ), [allContextProtocols, protocolFilters])

  const roleAndYearPapers = useMemo(() => {
    if (!data) return []
    return data.papers.filter((paper) =>
      roles.has(paper.publication_role) &&
      (paper.year ?? 9999) >= yearFrom && (paper.year ?? 9999) <= yearTo,
    )
  }, [data, roles, yearFrom, yearTo])

  const cells = useMemo(() => buildCells(contextRows, protocolsById), [contextRows, protocolsById])
  const visiblePaperIds = useMemo(() => {
    const candidates = new Set(roleAndYearPapers.map((paper) => paper.paper))
    const visible = new Set<string>()
    for (const cell of cells.values()) {
      if (candidates.has(cell.paperId) && filteredProtocolIds.has(cell.wideProtocolId)) visible.add(cell.paperId)
    }
    return visible
  }, [cells, filteredProtocolIds, roleAndYearPapers])
  const visiblePapers = useMemo(
    () => sortPapers(roleAndYearPapers.filter((paper) => visiblePaperIds.has(paper.paper))),
    [roleAndYearPapers, visiblePaperIds],
  )
  const visibleProtocols = useMemo(() => {
    const metadata = new Map(allContextProtocols.map((item) => [item.id, item]))
    const prevalence = new Map<string, Set<string>>()
    for (const cell of cells.values()) {
      if (!visiblePaperIds.has(cell.paperId) || !filteredProtocolIds.has(cell.wideProtocolId)) continue
      const papers = prevalence.get(cell.wideProtocolId) ?? new Set<string>()
      papers.add(cell.paperId)
      prevalence.set(cell.wideProtocolId, papers)
    }
    return sortWideProtocols([...prevalence].map(([id, papers]) => ({
      ...metadata.get(id)!, prevalence: papers.size,
    })), columnOrder)
  }, [allContextProtocols, cells, filteredProtocolIds, visiblePaperIds, columnOrder])
  const visibleCountByPaper = useMemo(() => {
    const counts = new Map<string, number>()
    for (const cell of cells.values()) {
      if (filteredProtocolIds.has(cell.wideProtocolId)) counts.set(cell.paperId, (counts.get(cell.paperId) ?? 0) + 1)
    }
    return counts
  }, [cells, filteredProtocolIds])

  function toggleRole(role: PublicationRole) {
    setRoles((current) => {
      const next = new Set(current)
      if (next.has(role)) next.delete(role)
      else next.add(role)
      return next
    })
    setSelection(null)
  }
  function selectDataset(value: string) {
    setDataset(value)
    setTask('')
    setProtocolFilters(emptyFilters())
    setSelection(null)
  }
  function selectTask(value: string) {
    setTask(value)
    setProtocolFilters(emptyFilters())
    setSelection(null)
  }
  function toggleProtocolFilter(key: ProtocolFilterKey, value: string) {
    setProtocolFilters((current) => {
      const next = { ...current, [key]: new Set(current[key]) }
      if (next[key].has(value)) next[key].delete(value)
      else next[key].add(value)
      return next
    })
    setSelection(null)
  }

  if (error) return <main className="state-message"><h1>Could not load the atlas</h1><p>{error}</p></main>
  if (!data) return <main className="state-message"><p>Loading curated evidence…</p></main>

  const selectedPaper = selection?.type === 'paper' ? papersById.get(selection.paperId) : undefined
  const selectedCell = selection?.type === 'cell' ? selection.cell : undefined

  return (
    <div className="atlas-app">
      <header className="atlas-view-header page-width">
        <div>
          <p className="page-kicker">Evaluation Atlas</p>
          <h1>How does the literature evaluate perturbation-response models?</h1>
          <p>Explore reported evaluation components for a selected dataset and prediction task.</p>
        </div>
        <div className="snapshot">
          <strong>{data.manifest.counts.papers}</strong> papers <span>·</span>
          <strong>{data.manifest.counts.protocols.toLocaleString()}</strong> evaluation implementations <span>·</span>
          snapshot {new Date(data.manifest.generated_at).toLocaleDateString()}
        </div>
      </header>

      <section className="control-panel" aria-label="Matrix controls">
        <div className="primary-controls">
          <label><span>Dataset or collection (10+ papers)</span><select value={dataset} onChange={(event) => selectDataset(event.target.value)}>
            <optgroup label="Experimental datasets">
              {canonicalDatasetOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </optgroup>
            {collectionOptions.length ? <optgroup label="Dataset collections">
              {collectionOptions.map((item) => <option key={item.id} value={item.id}>{item.name} (collection)</option>)}
            </optgroup> : null}
          </select></label>
          <label><span>Task</span><select value={effectiveTask} onChange={(event) => selectTask(event.target.value)}>
            {taskOptions.map((value) => <option key={value} value={value}>{taskLabel(value)}</option>)}
          </select></label>
          <label><span>Reporting tier</span><select value={tier} onChange={(event) => setTier(event.target.value as ReportingTier)}>
            <option value="main">Main</option>
            <option value="main_and_supplementary">All reported (including unclassified)</option>
            <option value="supplementary">Supplementary only</option>
          </select></label>
          <label><span>Evaluation scope</span><select value={evaluationScope} onChange={(event) => setEvaluationScope(event.target.value as EvaluationScope)}>
            <option value="all">All</option>
            <option value="per-condition">Per-condition</option>
            <option value="cross-perturbation">Cross-perturbation</option>
          </select></label>
          <fieldset className="role-filter"><legend>Publication role</legend>
            {ROLE_ORDER.map((role) => <label key={role} className={roles.has(role) ? 'active' : ''}>
              <input type="checkbox" checked={roles.has(role)} onChange={() => toggleRole(role)} />{ROLE_LABELS[role]}
            </label>)}
          </fieldset>
          <div className="year-filter"><span>Publication year</span><div>
            <input type="number" min="2010" max="2030" value={yearFrom} onChange={(event) => setYearFrom(Number(event.target.value))} />
            <span>–</span>
            <input type="number" min="2010" max="2030" value={yearTo} onChange={(event) => setYearTo(Number(event.target.value))} />
          </div></div>
        </div>
        {selectedDataset?.record_kind === 'collection' ? <p className="collection-notice">
          <strong>Dataset collection.</strong> {selectedDataset.collection_details}
          {selectedDataset.constituent_dataset_ids.length
            ? ` Registered members (${selectedDataset.constituent_scope}): ${selectedDataset.constituent_dataset_ids.join(', ')}.`
            : ` Registered membership is ${selectedDataset.constituent_scope}; no local constituent records are listed yet.`}
        </p> : null}
        <div className="protocol-controls"><span className="protocol-filter-label">Matrix view</span>
          <label className="column-order"><span>Order</span><select value={columnOrder} onChange={(event) => setColumnOrder(event.target.value as ColumnOrder)}>
            <option value="metric-first">Metric first</option>
            <option value="representation-first">Representation first</option>
          </select></label>
          {PRIMARY_PROTOCOL_FILTERS.map((key) => <MultiFilter
            key={key} filterKey={key} values={protocolFilterValues[key]}
            selected={protocolFilters[key]} onChange={toggleProtocolFilter}
          />)}
          <details className="more-filters">
            <summary>More filters{SECONDARY_PROTOCOL_FILTERS.reduce((count, key) => count + protocolFilters[key].size, 0) ? (
              <span>{SECONDARY_PROTOCOL_FILTERS.reduce((count, key) => count + protocolFilters[key].size, 0)}</span>
            ) : null}</summary>
            <div className="more-filter-popover">
              {SECONDARY_PROTOCOL_FILTERS.map((key) => <MultiFilter
                key={key} filterKey={key} values={protocolFilterValues[key]}
                selected={protocolFilters[key]} onChange={toggleProtocolFilter}
              />)}
            </div>
          </details>
          {Object.values(protocolFilters).some((value) => value.size) ? <button
            className="clear-button" type="button" onClick={() => setProtocolFilters(emptyFilters())}
          >Clear protocol filters</button> : null}
        </div>
      </section>

      <section className="matrix-intro">
        <p><strong>{visiblePapers.length}</strong> papers · <strong>{visibleProtocols.length}</strong> visible protocols · dark cells indicate reported use</p>
        <p className="matrix-hint">Hover to inspect · click a paper or filled cell to pin evidence</p>
      </section>

      <div className={`workspace ${selection ? 'has-panel' : ''}`}>
        <section className="matrix-scroll" aria-label="Evaluation protocol matrix">
          <Matrix
            papers={visiblePapers} protocols={visibleProtocols} cells={cells}
            visibleCountByPaper={visibleCountByPaper} onHover={setHover} onSelect={setSelection}
          />
        </section>
        {selection ? <aside className="detail-panel">
          <button className="close-panel" type="button" onClick={() => setSelection(null)} aria-label="Close details">×</button>
          {selectedPaper ? <PaperDetails paper={selectedPaper} visibleCount={visibleCountByPaper.get(selectedPaper.paper) ?? 0} />
            : selectedCell ? <CellDetails
              cell={selectedCell} paper={papersById.get(selectedCell.paperId)}
              protocolsById={protocolsById} contextsById={contextsById} evidenceById={evidenceById}
            /> : null}
        </aside> : null}
      </div>
      {hover ? <HoverCard hover={hover} protocolsById={protocolsById} evidenceById={evidenceById} /> : null}
    </div>
  )
}
