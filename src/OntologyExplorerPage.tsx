import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { loadOntologyReference } from './data'
import { bandValueExpandedLabel, bandValueLabel, displayToken, formatRegistryLabel } from './model'
import type {
  CanonicalMetricEntry,
  OntologyEntitySpec,
  OntologyReferenceData,
  RankingEquivalenceEntry,
  VocabularyGroup,
  WideDisplayFamilyEntry,
} from './ontologyReferenceTypes'
import { bandValueTone, colorFor } from './palette'
import type { WideProtocol } from './types'
import './OntologyExplorerPage.css'

export type ExplorerTab = 'entities' | 'vocabularies' | 'metrics' | 'examples'

const TAB_ITEMS: Array<{ id: ExplorerTab; label: string; shortLabel: string }> = [
  { id: 'entities', label: 'Entity & relationship model', shortLabel: 'Entities' },
  { id: 'vocabularies', label: 'Controlled vocabularies & matrix bands', shortLabel: 'Vocabularies' },
  { id: 'metrics', label: 'Metric & equivalence registries', shortLabel: 'Metrics' },
  { id: 'examples', label: 'Curated record walkthroughs', shortLabel: 'Examples' },
]

const ENTITY_LAYERS = [
  'Source & Provenance',
  'Task & Dataset Scope',
  'Protocol Construction',
  'Score Reporting',
] as const

const EXAMPLE_BAND_ORDER: Array<{ key: string; label: string; paletteKey: string }> = [
  { key: 'population', label: 'Representation', paletteKey: 'population' },
  { key: 'metric', label: 'Metric', paletteKey: 'metricGroup' },
  { key: 'space', label: 'Feature space', paletteKey: 'space' },
  { key: 'referencePopulation', label: 'Reference population', paletteKey: 'referencePopulation' },
  { key: 'featureSet', label: 'Feature set', paletteKey: 'featureSet' },
  { key: 'size', label: 'Feature number', paletteKey: 'size' },
  { key: 'targetPolicy', label: 'Target-gene policy', paletteKey: 'targetPolicy' },
  { key: 'weighting', label: 'Feature weighting', paletteKey: 'weighting' },
  { key: 'deObject', label: 'DE object', paletteKey: 'deObject' },
]

function parseTabFromSection(section?: string): ExplorerTab {
  if (section === 'vocabularies' || section === 'metrics' || section === 'examples' || section === 'entities') {
    return section
  }
  return 'entities'
}

function buildAtlasFilterHref(
  filterKey: string,
  filterValue: string,
  options?: { crossPerturbationOnly?: boolean },
): string {
  const params = new URLSearchParams()
  params.set('intervention', 'all')
  params.set(filterKey, filterValue)
  if (options?.crossPerturbationOnly) {
    params.set('evaluationScope', 'cross-condition')
  }
  return `#/atlas?${params.toString()}`
}

function orientationBadge(orientation: string): { text: string; tone: 'higher' | 'lower' | 'neutral' } {
  if (orientation === 'higher_is_better') return { text: '↑ Higher is better', tone: 'higher' }
  if (orientation === 'lower_is_better') return { text: '↓ Lower is better', tone: 'lower' }
  return { text: 'Orientation context-dependent', tone: 'neutral' }
}

function EntityModelSection({
  entities,
  selectedEntityId,
  onSelectEntity,
  onInspectVocabulary,
}: {
  entities: OntologyEntitySpec[]
  selectedEntityId: string
  onSelectEntity: (id: string) => void
  onInspectVocabulary: (vocabId: string) => void
}) {
  const entityById = useMemo(() => new Map(entities.map((e) => [e.id, e])), [entities])
  const selected = entityById.get(selectedEntityId) ?? entities[0]

  return (
    <section className="onto-section" id="entities" aria-labelledby="onto-entities-heading">
      <div className="onto-section-head">
        <div>
          <p className="page-kicker">Ontology structure</p>
          <h2 id="onto-entities-heading">Entity &amp; relationship model</h2>
        </div>
        <p className="onto-section-lead">
          Select any entity to inspect its fields, relationships, and modeling rationale—including why observed and predicted representations are tracked separately and why differential expression has a dedicated object.
        </p>
      </div>

      <div className="onto-entity-layout">
        <div className="onto-entity-diagram" role="region" aria-label="Ontology entity hierarchy">
          {ENTITY_LAYERS.map((layer) => {
            const layerEntities = entities.filter((e) => e.layer === layer)
            if (!layerEntities.length) return null
            return (
              <div className="onto-entity-layer" key={layer}>
                <p className="onto-layer-label">{layer}</p>
                <div className="onto-layer-cards">
                  {layerEntities.map((entity) => {
                    const active = entity.id === selected.id
                    const isRelated = selected.relationships.some((rel) => rel.target === entity.id)
                      || entity.relationships.some((rel) => rel.target === selected.id)
                    return (
                      <button
                        key={entity.id}
                        type="button"
                        className={`onto-entity-node${active ? ' is-selected' : ''}${!active && isRelated ? ' is-related' : ''}`}
                        aria-pressed={active}
                        onClick={() => onSelectEntity(entity.id)}
                      >
                        <span className="onto-entity-node-top">
                          <strong>{entity.name}</strong>
                          <span className="onto-count-badge">{entity.record_count.toLocaleString('en-US')}</span>
                        </span>
                        <span className="onto-entity-node-card">{entity.cardinality}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <article className="onto-entity-inspector" aria-live="polite">
          <div className="onto-inspector-head">
            <div>
              <p className="onto-inspector-layer">{selected.layer}</p>
              <h3>{selected.name}</h3>
            </div>
            <span className="onto-inspector-count">
              <strong>{selected.record_count.toLocaleString('en-US')}</strong>
              <span>in Atlas</span>
            </span>
          </div>
          <p className="onto-inspector-cardinality">{selected.cardinality}</p>
          <p className="onto-inspector-summary">{selected.summary}</p>

          {selected.relationships.length > 0 && (
            <div className="onto-inspector-block">
              <h4>Relationships</h4>
              <div className="onto-rel-pills">
                {selected.relationships.map((rel) => {
                  const target = entityById.get(rel.target)
                  return (
                    <button
                      key={`${rel.target}-${rel.label}`}
                      type="button"
                      className="onto-rel-pill"
                      onClick={() => onSelectEntity(rel.target)}
                    >
                      <span>{rel.label}</span>
                      <strong>{target?.name ?? rel.target}</strong>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="onto-inspector-block">
            <h4>Design rationale &amp; normative rules</h4>
            <ul className="onto-rationale-list">
              {selected.rationale.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>

          <div className="onto-inspector-block">
            <h4>Canonical fields</h4>
            <div className="onto-table-wrap">
              <table className="onto-fields-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Role &amp; semantics</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.fields.map((field) => (
                    <tr key={field.name}>
                      <td><code>{field.name}</code></td>
                      <td className="onto-field-type">{field.type}</td>
                      <td>
                        <span>{field.description}</span>
                        {field.vocabulary_id ? (
                          <button
                            type="button"
                            className="onto-inline-jump"
                            onClick={() => onInspectVocabulary(field.vocabulary_id!)}
                          >
                            Inspect vocabulary →
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

function VocabulariesSection({
  data,
  focusedVocabId,
  onFocusVocab,
  onClearFocusedVocab,
  onOpenMetrics,
}: {
  data: OntologyReferenceData
  focusedVocabId: string | null
  onFocusVocab: (vocabId: string) => void
  onClearFocusedVocab: () => void
  onOpenMetrics: () => void
}) {
  const [query, setQuery] = useState('')
  const [entityFilter, setEntityFilter] = useState<string>('all')
  const [matrixOnly, setMatrixOnly] = useState(false)

  const entityNames = useMemo(
    () => new Map(data.entities.map((e) => [e.id, e.name])),
    [data.entities],
  )

  const entityOptions = useMemo(() => {
    const ids = [...new Set(data.vocabularies.map((v) => v.entity_id))]
    return ids.map((id) => ({ id, name: entityNames.get(id) ?? id }))
  }, [data.vocabularies, entityNames])

  const filteredVocabularies = useMemo(() => {
    if (focusedVocabId) {
      return data.vocabularies.filter((vocab) => vocab.id === focusedVocabId)
    }
    const term = query.trim().toLowerCase()
    return data.vocabularies
      .filter((vocab) => {
        if (entityFilter !== 'all' && vocab.entity_id !== entityFilter) return false
        if (matrixOnly && !vocab.matrix_band_key) return false
        if (!term) return true
        const vocabMatch = `${vocab.title} ${vocab.field_path} ${vocab.description}`.toLowerCase().includes(term)
        if (vocabMatch) return true
        return vocab.values.some((item) =>
          `${item.value} ${item.compact_label} ${item.expanded_label} ${item.definition}`.toLowerCase().includes(term),
        )
      })
      .map((vocab) => {
        if (!term) return vocab
        const vocabMatch = `${vocab.title} ${vocab.field_path} ${vocab.description}`.toLowerCase().includes(term)
        if (vocabMatch) return vocab
        return {
          ...vocab,
          values: vocab.values.filter((item) =>
            `${item.value} ${item.compact_label} ${item.expanded_label} ${item.definition}`.toLowerCase().includes(term),
          ),
        }
      })
  }, [data.vocabularies, entityFilter, focusedVocabId, matrixOnly, query])

  return (
    <section className="onto-section" id="vocabularies" aria-labelledby="onto-vocab-heading">
      <div className="onto-section-head">
        <div>
          <p className="page-kicker">Controlled vocabulary &amp; display projection</p>
          <h2 id="onto-vocab-heading">Controlled vocabularies &amp; Atlas matrix bands</h2>
        </div>
        <p className="onto-section-lead">
          Every value below is exported directly from <code>database/build.py</code> and paired with live counts from the Atlas. Where a field projects onto the Atlas matrix, you can compare the raw database token against its compact and expanded display labels and open matching rows directly.
        </p>
      </div>

      <details className="onto-band-map" open={!focusedVocabId}>
        <summary>
          <span>How ontology fields map to the 9 Atlas matrix header bands</span>
          <span className="onto-band-map-hint">Includes projection rules (e.g. FM → NLE, unspecified → Ordinary)</span>
        </summary>
        <div className="onto-band-map-grid">
          {data.matrix_bands.map((band) => (
            <article className="onto-band-card" key={band.key}>
              <div className="onto-band-card-head">
                <strong>{band.label}</strong>
                <code>{band.source_field}</code>
              </div>
              <p>{band.derivation}</p>
              <p className="onto-band-note">{band.grouping_note}</p>
              <div className="onto-band-card-footer">
                {band.vocabulary_id ? (
                  <button
                    type="button"
                    className="onto-band-jump"
                    onClick={() => onFocusVocab(band.vocabulary_id!)}
                  >
                    Inspect values →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="onto-band-jump"
                    onClick={onOpenMetrics}
                  >
                    Open metric registries →
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </details>

      <div className="onto-toolbar">
        <label className="onto-search">
          <span className="sr-only">Search controlled vocabularies</span>
          <input
            type="search"
            placeholder="Search tokens, labels, fields, or definitions…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              if (focusedVocabId) onClearFocusedVocab()
            }}
          />
        </label>
        <div className="onto-filter-pills" role="group" aria-label="Filter vocabularies by entity">
          <button
            type="button"
            className={entityFilter === 'all' && !focusedVocabId ? 'is-active' : ''}
            onClick={() => {
              setEntityFilter('all')
              onClearFocusedVocab()
            }}
          >
            All ({data.vocabularies.length})
          </button>
          {entityOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={entityFilter === opt.id && !focusedVocabId ? 'is-active' : ''}
              onClick={() => {
                setEntityFilter(opt.id)
                onClearFocusedVocab()
              }}
            >
              {opt.name}
            </button>
          ))}
        </div>
        <label className="onto-checkbox-toggle">
          <input
            type="checkbox"
            checked={matrixOnly}
            onChange={(event) => {
              setMatrixOnly(event.target.checked)
              if (focusedVocabId) onClearFocusedVocab()
            }}
          />
          <span>Matrix bands only</span>
        </label>
      </div>

      {focusedVocabId ? (
        <div className="onto-focus-banner">
          <span>Filtered to vocabulary <code>{focusedVocabId}</code> from the entity inspector.</span>
          <button type="button" onClick={onClearFocusedVocab}>Show all vocabularies</button>
        </div>
      ) : null}

      {filteredVocabularies.length === 0 ? (
        <p className="onto-empty">No controlled vocabularies match “{query}”.</p>
      ) : (
        <div className="onto-vocab-list">
          {filteredVocabularies.map((vocab) => (
            <VocabCard
              key={vocab.id}
              vocab={vocab}
              entityName={entityNames.get(vocab.entity_id) ?? vocab.entity_id}
            />
          ))}
        </div>
      )}
    </section>
  )
}

function VocabCard({ vocab, entityName }: { vocab: VocabularyGroup; entityName: string }) {
  const hasAnyActions = vocab.values.some(
    (term) =>
      Boolean(vocab.atlas_filter_key && term.atlas_filter_value && term.item_count > 0)
      || Boolean(term.framework_page && term.framework_page !== vocab.framework_page),
  )
  return (
    <article className="onto-vocab-card" id={`vocab-${vocab.id}`}>
      <header className="onto-vocab-card-head">
        <div>
          <div className="onto-vocab-meta">
            <span className="onto-entity-tag">{entityName}</span>
            <code>{vocab.field_path}</code>
            {vocab.matrix_band_key ? <span className="onto-matrix-tag">Matrix band</span> : null}
          </div>
          <h3>{vocab.title}</h3>
          <p>{vocab.description}</p>
        </div>
        {vocab.framework_page ? (
          <a className="onto-topic-link" href={`#/framework/${vocab.framework_page}`}>
            Conceptual guide →
          </a>
        ) : null}
      </header>
      <div className="onto-table-wrap">
        <table className="onto-vocab-table">
          <thead>
            <tr>
              <th>DB token</th>
              <th>Display label</th>
              <th>Definition</th>
              <th>Atlas usage</th>
              {hasAnyActions ? <th>Explore</th> : null}
            </tr>
          </thead>
          <tbody>
            {vocab.values.map((term) => {
              const tone = bandValueTone(term.atlas_filter_value ?? term.value)
              const accent = vocab.palette_key
                ? colorFor(vocab.palette_key, term.atlas_filter_value ?? term.value)
                : null
              const canDeepLink = Boolean(vocab.atlas_filter_key && term.atlas_filter_value && term.item_count > 0)
              return (
                <tr key={term.value}>
                  <td><code className="onto-token">{term.value}</code></td>
                  <td>
                    <span
                      className={`onto-value-pill${accent && tone === 'normal' ? ' is-tinted' : ''}${tone === 'recessed' ? ' is-recessed' : ''}`}
                      style={accent && tone === 'normal' ? ({ '--onto-pill-accent': accent } as CSSProperties) : undefined}
                    >
                      {term.compact_label}
                    </span>
                    {term.expanded_label !== term.compact_label ? (
                      <span className="onto-expanded-label">{term.expanded_label}</span>
                    ) : null}
                  </td>
                  <td>{term.definition}</td>
                  <td className="onto-usage-cell">
                    <strong>{term.item_count.toLocaleString('en-US')}</strong>
                    <span>
                      {' '}{vocab.count_unit}
                      {vocab.count_unit !== 'sources' && term.paper_count > 0
                        ? ` · ${term.paper_count} ${term.paper_count === 1 ? 'source' : 'sources'}`
                        : ''}
                    </span>
                  </td>
                  {hasAnyActions ? (
                    <td className="onto-actions-cell">
                      <span className="onto-actions-inner">
                        {canDeepLink ? (
                          <a
                            className="onto-atlas-link"
                            href={buildAtlasFilterHref(vocab.atlas_filter_key!, term.atlas_filter_value!)}
                          >
                            Atlas ↗
                          </a>
                        ) : null}
                        {term.framework_page && term.framework_page !== vocab.framework_page ? (
                          <a className="onto-topic-mini-link" href={`#/framework/${term.framework_page}`}>
                            Guide
                          </a>
                        ) : null}
                      </span>
                    </td>
                  ) : null}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </article>
  )
}

function MetricRegistrySection({ data }: { data: OntologyReferenceData }) {
  const [viewMode, setViewMode] = useState<'hierarchy' | 'table'>('hierarchy')
  const [query, setQuery] = useState('')
  const [multiMemberOnly, setMultiMemberOnly] = useState(false)
  const [observedOnly, setObservedOnly] = useState(true)
  const [sortBy, setSortBy] = useState<'protocols' | 'papers' | 'label'>('protocols')

  const { wide_display_families, ranking_equivalence_families, canonical_metrics } = data.metric_hierarchy
  const eqById = useMemo(
    () => new Map<string, RankingEquivalenceEntry>(ranking_equivalence_families.map((f) => [f.id, f])),
    [ranking_equivalence_families],
  )
  const canonicalById = useMemo(
    () => new Map<string, CanonicalMetricEntry>(canonical_metrics.map((m) => [m.id, m])),
    [canonical_metrics],
  )

  const filteredWideFamilies = useMemo(() => {
    const term = query.trim().toLowerCase()
    return wide_display_families.filter((wide) => {
      if (observedOnly && wide.protocol_count === 0) return false
      if (multiMemberOnly && wide.canonical_metrics.length < 2 && wide.ranking_equivalence_families.length < 2) {
        return false
      }
      if (!term) return true
      if (`${wide.id} ${wide.label} ${displayToken(wide.id)}`.toLowerCase().includes(term)) return true
      for (const eqId of wide.ranking_equivalence_families) {
        const eq = eqById.get(eqId)
        if (eq && `${eq.id} ${eq.label}`.toLowerCase().includes(term)) return true
      }
      for (const metricId of wide.canonical_metrics) {
        const metric = canonicalById.get(metricId)
        if (
          metric &&
          `${metric.id} ${metric.label} ${metric.reported_names.join(' ')}`.toLowerCase().includes(term)
        ) {
          return true
        }
      }
      return false
    })
  }, [wide_display_families, observedOnly, multiMemberOnly, query, eqById, canonicalById])

  const filteredCanonical = useMemo(() => {
    const term = query.trim().toLowerCase()
    const items = canonical_metrics.filter((metric) => {
      if (observedOnly && metric.protocol_count === 0) return false
      if (multiMemberOnly) {
        const eqs = metric.allowed_ranking_equivalence_families.map((id) => eqById.get(id))
        const grouped = eqs.some((eq) => (eq?.canonical_metrics.length ?? 0) > 1)
        if (!grouped) return false
      }
      if (!term) return true
      return `${metric.id} ${metric.label} ${metric.allowed_ranking_equivalence_families.join(' ')} ${metric.wide_display_families.join(' ')} ${metric.reported_names.join(' ')}`
        .toLowerCase()
        .includes(term)
    })
    return [...items].sort((left, right) => {
      if (sortBy === 'label') return left.label.localeCompare(right.label)
      if (sortBy === 'papers') return right.paper_count - left.paper_count || right.protocol_count - left.protocol_count
      return right.protocol_count - left.protocol_count || left.label.localeCompare(right.label)
    })
  }, [canonical_metrics, observedOnly, multiMemberOnly, query, sortBy, eqById])

  return (
    <section className="onto-section" id="metrics" aria-labelledby="onto-metrics-heading">
      <div className="onto-section-head">
        <div>
          <p className="page-kicker">Three-tier metric resolution</p>
          <h2 id="onto-metrics-heading">Metric &amp; ranking-equivalence registries</h2>
        </div>
        <p className="onto-section-lead">
          Papers often use different names for equivalent formulas—or the same name for different ones. The Atlas resolves every source-reported name through <strong>{data.summary.canonical_metrics} canonical metrics</strong>, <strong>{data.summary.ranking_equivalence_families} ranking-equivalence families</strong> (identical model orderings when all other protocol choices are fixed), and <strong>{data.summary.wide_display_families} wide display families</strong> used as Atlas matrix columns.
        </p>
      </div>

      <div className="onto-metric-flow" aria-label="Three-tier metric hierarchy">
        <div><span>1. Source prose</span><strong>metric_reported</strong><small>Author wording preserved for provenance</small></div>
        <span className="onto-flow-arrow" aria-hidden="true">→</span>
        <div><span>2. Standardized formula</span><strong>metric_canonical ({data.summary.canonical_metrics})</strong><small>Defined in metric_registry.yaml</small></div>
        <span className="onto-flow-arrow" aria-hidden="true">→</span>
        <div><span>3. Order-preserving family</span><strong>ranking_equivalence_family ({data.summary.ranking_equivalence_families})</strong><small>Preserves model ranking</small></div>
        <span className="onto-flow-arrow" aria-hidden="true">→</span>
        <div><span>4. Atlas matrix column</span><strong>wide_display_family ({data.summary.wide_display_families})</strong><small>Readable column heading</small></div>
      </div>

      <div className="onto-toolbar">
        <label className="onto-search">
          <span className="sr-only">Search metrics, equivalence families, or reported paper names</span>
          <input
            type="search"
            placeholder="Search canonical metric, equivalence family, or paper name (e.g. RMSE, PDS, MMD)…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="segmented-control" role="group" aria-label="Registry view mode">
          <button
            type="button"
            className={viewMode === 'hierarchy' ? 'is-active' : ''}
            aria-pressed={viewMode === 'hierarchy'}
            onClick={() => setViewMode('hierarchy')}
          >
            Hierarchy ({filteredWideFamilies.length})
          </button>
          <button
            type="button"
            className={viewMode === 'table' ? 'is-active' : ''}
            aria-pressed={viewMode === 'table'}
            onClick={() => setViewMode('table')}
          >
            Canonical table ({filteredCanonical.length})
          </button>
        </div>
        <label className="onto-checkbox-toggle">
          <input
            type="checkbox"
            checked={multiMemberOnly}
            onChange={(event) => setMultiMemberOnly(event.target.checked)}
          />
          <span>Multi-metric groups only</span>
        </label>
        <label className="onto-checkbox-toggle">
          <input
            type="checkbox"
            checked={observedOnly}
            onChange={(event) => setObservedOnly(event.target.checked)}
          />
          <span>Used in Atlas only</span>
        </label>
        {viewMode === 'table' ? (
          <label className="onto-sort-select">
            <span>Sort</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value as 'protocols' | 'papers' | 'label')}>
              <option value="protocols">Most protocols</option>
              <option value="papers">Most sources</option>
              <option value="label">Alphabetical</option>
            </select>
          </label>
        ) : null}
      </div>

      {viewMode === 'hierarchy' ? (
        <div className="onto-wide-list">
          {filteredWideFamilies.length === 0 ? (
            <p className="onto-empty">No metric families match the current filter.</p>
          ) : (
            filteredWideFamilies.map((wide, index) => (
              <WideFamilyCard
                key={wide.id}
                wide={wide}
                eqById={eqById}
                canonicalById={canonicalById}
                defaultOpen={index < 3 || Boolean(query.trim()) || multiMemberOnly}
              />
            ))
          )}
        </div>
      ) : (
        <div className="onto-table-wrap onto-metric-table-card">
          <table className="onto-vocab-table">
            <thead>
              <tr>
                <th>Canonical metric</th>
                <th>Orientation</th>
                <th>Ranking-equivalence → Matrix family</th>
                <th>Observed paper names</th>
                <th>Atlas usage</th>
                <th>Explore</th>
              </tr>
            </thead>
            <tbody>
              {filteredCanonical.map((metric) => {
                const badge = orientationBadge(metric.default_orientation)
                const primaryWide = metric.wide_display_families[0]
                return (
                  <tr key={metric.id}>
                    <td>
                      <strong>{formatRegistryLabel(metric.id, metric.label)}</strong>
                      <div><code className="onto-token">{metric.id}</code></div>
                    </td>
                    <td><span className={`onto-orient onto-orient-${badge.tone}`}>{badge.text}</span></td>
                    <td>
                      <div className="onto-mapping-chain">
                        <code>{metric.allowed_ranking_equivalence_families.join(', ')}</code>
                        <span>→</span>
                        <strong>{metric.wide_display_families.map((id) => displayToken(id)).join(', ')}</strong>
                      </div>
                    </td>
                    <td>
                      {metric.reported_names.length ? (
                        <div className="onto-reported-chips">
                          {metric.reported_names.slice(0, 4).map((name) => <span key={name}>{name}</span>)}
                        </div>
                      ) : <span className="onto-muted">—</span>}
                    </td>
                    <td className="onto-usage-cell">
                      <strong>{metric.protocol_count}</strong>
                      <span> protocols · {metric.paper_count} {metric.paper_count === 1 ? 'source' : 'sources'}</span>
                    </td>
                    <td className="onto-actions-cell">
                      {primaryWide && metric.protocol_count > 0 ? (
                        <a
                          className="onto-atlas-link"
                          href={buildAtlasFilterHref('metric', primaryWide, {
                            crossPerturbationOnly: metric.cross_perturbation_only,
                          })}
                        >
                          Atlas ↗
                        </a>
                      ) : null}
                      {metric.framework_page ? (
                        <a className="onto-topic-mini-link" href={`#/framework/${metric.framework_page}`}>
                          Guide
                        </a>
                      ) : null}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function WideFamilyCard({
  wide,
  eqById,
  canonicalById,
  defaultOpen,
}: {
  wide: WideDisplayFamilyEntry
  eqById: Map<string, RankingEquivalenceEntry>
  canonicalById: Map<string, CanonicalMetricEntry>
  defaultOpen: boolean
}) {
  const displayName = displayToken(wide.id)
  return (
    <details className="onto-wide-card" open={defaultOpen}>
      <summary>
        <div className="onto-wide-summary-left">
          <strong>{displayName}</strong>
          <code>{wide.id}</code>
          {wide.canonical_metrics.length > 1 ? (
            <span className="onto-group-chip">{wide.canonical_metrics.length} canonical metrics</span>
          ) : null}
          {wide.cross_perturbation_only ? (
            <span className="onto-scope-chip">Cross-condition</span>
          ) : null}
        </div>
        <div className="onto-wide-summary-right">
          <span><strong>{wide.protocol_count}</strong> protocols · <strong>{wide.paper_count}</strong> sources</span>
        </div>
      </summary>
      <div className="onto-wide-body">
        <div className="onto-wide-actions">
          {wide.protocol_count > 0 ? (
            <a
              className="onto-atlas-link"
              href={buildAtlasFilterHref('metric', wide.id, {
                crossPerturbationOnly: wide.cross_perturbation_only,
              })}
            >
              Open “{displayName}” in Atlas ↗
            </a>
          ) : null}
          {wide.framework_page ? (
            <a className="onto-topic-link" href={`#/framework/${wide.framework_page}`}>
              Read conceptual page →
            </a>
          ) : null}
        </div>
        <div className="onto-eq-list">
          {wide.ranking_equivalence_families.map((eqId) => {
            const eq = eqById.get(eqId)
            if (!eq) return null
            return (
              <div className="onto-eq-group" key={eq.id}>
                <div className="onto-eq-head">
                  <div>
                    <span className="onto-eq-kicker">Ranking-equivalence family</span>
                    <h4>{formatRegistryLabel(eq.id, eq.label)} <code>{eq.id}</code></h4>
                  </div>
                  <span className="onto-eq-counts">{eq.protocol_count} protocols · {eq.paper_count} sources</span>
                </div>
                <div className="onto-canonical-grid">
                  {eq.canonical_metrics.map((metricId) => {
                    const metric = canonicalById.get(metricId)
                    if (!metric) return null
                    const badge = orientationBadge(metric.default_orientation)
                    return (
                      <div className="onto-canonical-card" key={metric.id}>
                        <div className="onto-canonical-top">
                          <strong>{formatRegistryLabel(metric.id, metric.label)}</strong>
                          <span className={`onto-orient onto-orient-${badge.tone}`}>{badge.text}</span>
                        </div>
                        <code className="onto-token">{metric.id}</code>
                        <div className="onto-canonical-meta">
                          <span>{metric.protocol_count} protocols · {metric.paper_count} sources</span>
                        </div>
                        {metric.reported_names.length > 0 ? (
                          <div className="onto-reported-chips">
                            <span className="onto-reported-label">Reported as:</span>
                            {metric.reported_names.slice(0, 5).map((name) => <span key={name}>{name}</span>)}
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </details>
  )
}

function ExamplesSection({ data }: { data: OntologyReferenceData }) {
  const [selectedId, setSelectedId] = useState(data.examples[0]?.id ?? '')
  const example = data.examples.find((item) => item.id === selectedId) ?? data.examples[0]
  if (!example) return null

  return (
    <section className="onto-section" id="examples" aria-labelledby="onto-examples-heading">
      <div className="onto-section-head">
        <div>
          <p className="page-kicker">From YAML record to Atlas matrix</p>
          <h2 id="onto-examples-heading">Curated record walkthroughs</h2>
        </div>
        <p className="onto-section-lead">
          Inspect real curated protocols side by side with their Atlas matrix ribbon projection, metric resolution chain, and linked reporting pipelines.
        </p>
      </div>

      <div className="onto-example-tabs" role="tablist" aria-label="Example curated protocols">
        {data.examples.map((item) => {
          const active = item.id === example.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'is-active' : ''}
              onClick={() => setSelectedId(item.id)}
            >
              <strong>{item.title}</strong>
              <span>{item.subtitle}</span>
            </button>
          )
        })}
      </div>

      <div className="onto-example-card">
        <div className="onto-example-intro">
          <div>
            <h3>{example.title}</h3>
            <p className="onto-example-source">
              Source: <a href={`#/papers/${encodeURIComponent(example.paper)}`}>{example.paper_title}</a>
              {example.paper_year ? ` (${example.paper_year})` : ''} · <code>{example.protocol_id}</code>
            </p>
            <p>{example.why_notable}</p>
          </div>
          <div className="onto-example-actions">
            <a className="onto-atlas-link prominent" href={example.atlas_link}>
              Open matching columns in Atlas ↗
            </a>
            <a className="onto-topic-link" href={`#/papers/${encodeURIComponent(example.paper)}`}>
              Inspect source record →
            </a>
          </div>
        </div>

        <div className="onto-example-grid">
          <div className="onto-example-yaml">
            <h4>Canonical YAML (<code>database/records/{example.paper}.yaml</code>)</h4>
            <pre><code>{example.yaml_snippet}</code></pre>
          </div>

          <div className="onto-example-projection">
            <h4>Atlas matrix ribbon projection</h4>
            <div className="onto-ribbon-table">
              {EXAMPLE_BAND_ORDER.map((band) => {
                const rawVal = example.matrix_bands[band.key] ?? 'N/A'
                const tone = bandValueTone(rawVal)
                const accent = band.key === 'metric'
                  ? colorFor('metricGroup', example.matrix_bands.metricFamily ?? 'Expression centroid')
                  : colorFor(band.paletteKey, rawVal)
                const bandKey = band.key as keyof WideProtocol
                const compact = band.key === 'metric'
                  ? displayToken(rawVal)
                  : bandValueLabel(bandKey, rawVal)
                const expanded = band.key === 'metric'
                  ? displayToken(rawVal)
                  : bandValueExpandedLabel(bandKey, rawVal)
                return (
                  <div className="onto-ribbon-row" key={band.key}>
                    <span className="onto-ribbon-label">{band.label}</span>
                    <span
                      className={`onto-value-pill${tone === 'normal' ? ' is-tinted' : ' is-recessed'}`}
                      style={tone === 'normal' ? ({ '--onto-pill-accent': accent } as CSSProperties) : undefined}
                      title={expanded}
                    >
                      {compact}
                    </span>
                    <span className="onto-ribbon-expanded">{expanded !== compact ? expanded : ''}</span>
                  </div>
                )
              })}
              <div className="onto-ribbon-row">
                <span className="onto-ribbon-label">Comparison scope</span>
                <span className="onto-value-pill">{example.matrix_bands.crossPerturbation}</span>
                <span className="onto-ribbon-expanded" />
              </div>
            </div>

            <div className="onto-resolution-box">
              <h4>Metric resolution chain</h4>
              <ol>
                <li><span>metric_reported</span><strong>{example.metric_reported}</strong></li>
                <li><span>metric_canonical</span><code>{example.metric_canonical}</code></li>
                <li><span>ranking_equivalence_family</span><code>{example.ranking_equivalence_family}</code></li>
                <li><span>wide_display_family</span><code>{example.wide_display_family}</code></li>
              </ol>
            </div>

            {example.reporting_pipelines.length > 0 ? (
              <div className="onto-resolution-box">
                <h4>Consumed by ReportingPipeline ({example.reporting_pipelines.length})</h4>
                <ul className="onto-pipeline-list">
                  {example.reporting_pipelines.map((pipe) => (
                    <li key={pipe.id}>
                      <strong>{pipe.label}</strong>
                      <code>{pipe.step_summary}</code>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

export function OntologyExplorerView({
  data,
  initialSection,
}: {
  data: OntologyReferenceData
  initialSection?: string
}) {
  const [tabOverride, setTabOverride] = useState<{ section: string | undefined; tab: ExplorerTab } | null>(null)
  const [selectedEntityId, setSelectedEntityId] = useState<string>(data.entities[0]?.id ?? 'scholarly_record')
  const [focusedVocabId, setFocusedVocabId] = useState<string | null>(null)

  const activeTab = tabOverride && tabOverride.section === initialSection
    ? tabOverride.tab
    : parseTabFromSection(initialSection)

  function setActiveTab(tab: ExplorerTab) {
    setTabOverride({ section: initialSection, tab })
  }

  function handleInspectVocabulary(vocabId: string) {
    setFocusedVocabId(vocabId)
    setActiveTab('vocabularies')
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const target = document.getElementById(`vocab-${vocabId}`) ?? document.getElementById('vocabularies')
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  return (
    <div className="ontology-explorer-page page-width">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="#/framework">Evaluation Framework</a>
        <span>/</span>
        <span>Technical Ontology</span>
      </nav>

      <header className="onto-hero">
        <div className="onto-hero-copy">
          <div className="onto-hero-kicker-row">
            <p className="page-kicker">Technical specification</p>
            <span className="onto-schema-badge">Schema v{data.schema_version}.0</span>
          </div>
          <h1>Evaluation-protocol ontology</h1>
          <p>
            While the <a href="#/framework">Evaluation Framework</a> introduces the conceptual taxonomy, this explorer exposes the formal data model behind the Atlas—entities, controlled vocabularies, ranking-equivalence registries, and how curated YAML records project onto matrix columns.
          </p>
        </div>
        <dl className="onto-hero-stats" aria-label="Ontology summary counts">
          <div><dt>Entities</dt><dd>{data.summary.entities}</dd></div>
          <div><dt>Vocabularies</dt><dd>{data.summary.vocabulary_groups} <small>({data.summary.vocabulary_terms} terms)</small></dd></div>
          <div><dt>Canonical metrics</dt><dd>{data.summary.canonical_metrics}</dd></div>
          <div><dt>Equivalence → Matrix</dt><dd>{data.summary.ranking_equivalence_families} → {data.summary.wide_display_families}</dd></div>
        </dl>
      </header>

      <nav className="onto-tabs" aria-label="Ontology sections" role="tablist">
        {TAB_ITEMS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'is-active' : ''}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="onto-tab-full">{tab.label}</span>
              <span className="onto-tab-short">{tab.shortLabel}</span>
            </button>
          )
        })}
      </nav>

      {activeTab === 'entities' ? (
        <EntityModelSection
          entities={data.entities}
          selectedEntityId={selectedEntityId}
          onSelectEntity={setSelectedEntityId}
          onInspectVocabulary={handleInspectVocabulary}
        />
      ) : null}

      {activeTab === 'vocabularies' ? (
        <VocabulariesSection
          data={data}
          focusedVocabId={focusedVocabId}
          onFocusVocab={handleInspectVocabulary}
          onClearFocusedVocab={() => setFocusedVocabId(null)}
          onOpenMetrics={() => setActiveTab('metrics')}
        />
      ) : null}

      {activeTab === 'metrics' ? <MetricRegistrySection data={data} /> : null}

      {activeTab === 'examples' ? <ExamplesSection data={data} /> : null}
    </div>
  )
}

export function OntologyExplorerPage({ initialSection }: { initialSection?: string }) {
  const [data, setData] = useState<OntologyReferenceData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    loadOntologyReference()
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load ontology reference.')
      })
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <div className="state-message">
        <h1>Could not load the ontology explorer</h1>
        <p>{error}</p>
        <p className="state-message-actions"><a href="#/framework">Return to Evaluation Framework</a></p>
      </div>
    )
  }
  if (!data) {
    return <div className="state-message"><p>Loading technical ontology…</p></div>
  }
  return <OntologyExplorerView data={data} initialSection={initialSection} />
}
