// PROTOTYPE: three relationship layouts on the existing framework route, selected by ?taxonomyVariant=.
import { useEffect, useMemo, useState, type CSSProperties, type FocusEvent, type MouseEvent } from 'react'
import { COLORS } from './palette'
import './TaxonomyRelationshipsPrototype.css'

type RouteId = 'single-cell' | 'centroid' | 'composition' | 'delta' | 'de' | 'enrichment'
type VariantId = 'columns' | 'graph' | 'matrix'

interface TaxonomyLink {
  id: string
  label: string
  href: string
}

interface RouteDefinition {
  id: RouteId
  operation: string
  operationHref?: string
  operationDetail?: string
  object: string
  metricIds: string[]
  formDependent?: boolean
}

const variants: Array<{ id: VariantId; label: string }> = [
  { id: 'columns', label: 'Aligned route columns' },
  { id: 'graph', label: 'Branching graph' },
  { id: 'matrix', label: 'Relationship matrix' },
]

const preparation: TaxonomyLink[] = [
  { id: 'normalization', label: 'Normalization', href: '#/framework/normalization' },
  { id: 'feature-selection', label: 'Feature selection & weighting', href: '#/framework/feature-selection' },
  { id: 'embedding', label: 'Embedding', href: '#/framework/embedding' },
]

const metrics: Record<string, TaxonomyLink> = {
  marginal: { id: 'marginal', label: 'Marginal distribution metrics', href: '#/framework/marginal-distribution-metrics' },
  joint: { id: 'joint', label: 'Joint distribution metrics', href: '#/framework/joint-distribution-metrics' },
  centroid: { id: 'centroid-metric', label: 'Centroid metrics', href: '#/framework/centroid-metrics' },
  composition: { id: 'composition-metric', label: 'Composition metrics', href: '#/framework/composition-metrics' },
  de: { id: 'de-metric', label: 'Differential-expression metrics', href: '#/framework/differential-expression-metrics' },
}

const routes: RouteDefinition[] = [
  {
    id: 'single-cell',
    operation: 'Retain cells',
    operationDetail: 'No population summary',
    object: 'Single-cell distribution',
    metricIds: ['marginal', 'joint'],
  },
  {
    id: 'centroid',
    operation: 'Population summarization',
    operationHref: '#/framework/population-summarization',
    operationDetail: 'Global or group summary',
    object: 'Expression centroid / pseudobulk',
    metricIds: ['centroid'],
  },
  {
    id: 'composition',
    operation: 'Population summarization',
    operationHref: '#/framework/population-summarization',
    operationDetail: 'Summarize group proportions',
    object: 'Composition vector',
    metricIds: ['composition'],
  },
  {
    id: 'delta',
    operation: 'Reference centering',
    operationHref: '#/framework/effect-isolation',
    operationDetail: 'Perturbation-effect isolation',
    object: 'Reference-centered vector',
    metricIds: ['centroid'],
  },
  {
    id: 'de',
    operation: 'Differential-expression analysis',
    operationHref: '#/framework/effect-isolation',
    operationDetail: 'Perturbation-effect isolation',
    object: 'Differential-expression summary',
    metricIds: ['de'],
  },
  {
    id: 'enrichment',
    operation: 'Enrichment analysis',
    operationHref: '#/framework/enrichment-analysis',
    operationDetail: 'From single-cell, pseudobulk, or DE statistics',
    object: 'Enrichment scores',
    metricIds: ['centroid', 'marginal', 'joint', 'de'],
    formDependent: true,
  },
]

function routeIdsForMetric(metricId: string) {
  return routes.filter((route) => route.metricIds.includes(metricId)).map((route) => route.id)
}

function idsEqual(left: RouteId[] | null, right: RouteId[]) {
  return Boolean(left && left.length === right.length && left.every((id) => right.includes(id)))
}

function useRouteHighlight() {
  const [hovered, setHovered] = useState<RouteId[] | null>(null)
  const [pinned, setPinned] = useState<RouteId[] | null>(null)
  const active = hovered ?? pinned

  useEffect(() => {
    const clear = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPinned(null)
    }
    window.addEventListener('keydown', clear)
    return () => window.removeEventListener('keydown', clear)
  }, [])

  const bind = (routeIds: RouteId[]) => ({
    onMouseEnter: (_event: MouseEvent) => setHovered(routeIds),
    onMouseLeave: (_event: MouseEvent) => setHovered(null),
    onFocus: (_event: FocusEvent) => setHovered(routeIds),
    onBlur: (_event: FocusEvent) => setHovered(null),
  })

  return {
    active,
    bind,
    isActive: (routeIds: RouteId[]) => Boolean(active?.some((id) => routeIds.includes(id))),
    isMuted: (routeIds: RouteId[]) => Boolean(active && !active.some((id) => routeIds.includes(id))),
    isPinned: (routeIds: RouteId[]) => idsEqual(pinned, routeIds),
    toggle: (routeIds: RouteId[]) => setPinned((current) => idsEqual(current, routeIds) ? null : routeIds),
  }
}

type Highlight = ReturnType<typeof useRouteHighlight>

function highlightClass(highlight: Highlight, routeIds: RouteId[]) {
  if (highlight.isMuted(routeIds)) return ' trp-muted'
  if (highlight.isActive(routeIds)) return ' trp-active'
  return ''
}

function PreparationBand() {
  return (
    <section className="trp-preparation" aria-label="Optional feature preparation">
      <div>
        <strong>Optional feature preparation</strong>
        <span>May precede any route; these choices do not determine the evaluated object.</span>
      </div>
      <nav aria-label="Feature preparation choices">
        {preparation.map((item) => <a href={item.href} key={item.id}>{item.label}</a>)}
      </nav>
    </section>
  )
}

function OperationNode({ route, routeIds, highlight, compact = false }: { route: RouteDefinition; routeIds: RouteId[]; highlight: Highlight; compact?: boolean }) {
  const className = `trp-operation${compact ? ' trp-node-compact' : ''}${highlightClass(highlight, routeIds)}`
  const content = <><strong>{route.operation}</strong>{route.operationDetail ? <span>{route.operationDetail}</span> : null}</>
  return route.operationHref
    ? <a className={className} href={route.operationHref} {...highlight.bind(routeIds)}>{content}</a>
    : <div className={className} {...highlight.bind(routeIds)}>{content}</div>
}

function ObjectNode({ route, highlight, compact = false }: { route: RouteDefinition; highlight: Highlight; compact?: boolean }) {
  const routeIds = [route.id]
  const metricLabels = route.metricIds.map((id) => metrics[id].label).join(', ')
  const label = `${route.object}. Produced through ${route.operation}. Compatible with ${metricLabels}${route.formDependent ? ', depending on retained form' : ''}.`
  return (
    <button
      aria-label={label}
      aria-pressed={highlight.isPinned(routeIds)}
      className={`trp-object${compact ? ' trp-node-compact' : ''}${highlightClass(highlight, routeIds)}`}
      onClick={() => highlight.toggle(routeIds)}
      type="button"
      {...highlight.bind(routeIds)}
    >
      {route.object}
    </button>
  )
}

function MetricNode({ metricId, routeIds, highlight, dependent = false, compact = false }: { metricId: string; routeIds: RouteId[]; highlight: Highlight; dependent?: boolean; compact?: boolean }) {
  const metric = metrics[metricId]
  return (
    <a
      className={`trp-metric${dependent ? ' trp-dependent' : ''}${compact ? ' trp-node-compact' : ''}${highlightClass(highlight, routeIds)}`}
      href={metric.href}
      {...highlight.bind(routeIds)}
    >
      {metric.label}
    </a>
  )
}

function InputStage() {
  return (
    <section className="trp-input" aria-labelledby="trp-input-heading">
      <p>Within one condition</p>
      <h2 id="trp-input-heading">Observed and predicted responses</h2>
      <div><strong>Observed response</strong><span>Experimental single-cell perturbation data.</span></div>
      <div><strong>Predicted response</strong><span>A model prediction in any supported form.</span></div>
    </section>
  )
}

function DownstreamStages() {
  return (
    <div className="trp-downstream">
      <section style={{ '--trp-color': COLORS.crossPerturbation['Relational Structure'] } as CSSProperties}>
        <p>Across perturbations</p>
        <h2><a href="#/framework/cross-perturbation">Cross-perturbation evaluation</a></h2>
        <div><a href="#/framework/retrieval-based-evaluation">Retrieval-based</a><a href="#/framework/effect-size-evaluation">Effect-size</a></div>
      </section>
      <section style={{ '--trp-color': COLORS.featureSet.Curated } as CSSProperties}>
        <p>From scores to results</p>
        <h2><a href="#/framework/reporting">Score transformation & reporting</a></h2>
        <div><a href="#/framework/baseline-normalization">Baseline normalization</a><a href="#/framework/aggregation-reporting">Aggregation & stratification</a></div>
      </section>
    </div>
  )
}

function RouteArrow({ dependent = false }: { dependent?: boolean }) {
  return <span className={`trp-arrow${dependent ? ' trp-arrow-dependent' : ''}`} aria-hidden="true" />
}

function ColumnsVariant({ highlight }: { highlight: Highlight }) {
  return (
    <section className="trp-variant trp-columns" aria-labelledby="trp-columns-title">
      <h2 className="sr-only" id="trp-columns-title">Aligned route columns</h2>
      <PreparationBand />
      <div className="trp-column-headings" aria-hidden="true"><span>Object-defining operation</span><span>Evaluated object</span><span>Compatible metric family</span></div>
      <div className="trp-route-columns">
        {routes.map((route) => (
          <article className={`trp-route-card${highlightClass(highlight, [route.id])}`} key={route.id} {...highlight.bind([route.id])}>
            <OperationNode route={route} routeIds={[route.id]} highlight={highlight} compact />
            <RouteArrow />
            <ObjectNode route={route} highlight={highlight} compact />
            <RouteArrow dependent={route.formDependent} />
            <div className="trp-route-metrics">
              {route.metricIds.map((metricId) => <MetricNode compact dependent={route.formDependent} highlight={highlight} key={metricId} metricId={metricId} routeIds={routeIdsForMetric(metricId)} />)}
              {route.formDependent ? <small>Depends on retained form</small> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

const graphGroups: Array<{ operationRoute: RouteDefinition; routeIds: RouteId[]; routes: RouteDefinition[] }> = [
  { operationRoute: routes[0], routeIds: ['single-cell'], routes: [routes[0]] },
  { operationRoute: { ...routes[1], operationDetail: 'Global, group, or composition summary' }, routeIds: ['centroid', 'composition'], routes: [routes[1], routes[2]] },
  { operationRoute: { ...routes[3], operation: 'Perturbation-effect isolation', operationDetail: 'Reference centering or DE analysis' }, routeIds: ['delta', 'de'], routes: [routes[3], routes[4]] },
  { operationRoute: routes[5], routeIds: ['enrichment'], routes: [routes[5]] },
]

function GraphVariant({ highlight }: { highlight: Highlight }) {
  return (
    <section className="trp-variant trp-graph" aria-labelledby="trp-graph-title">
      <h2 className="sr-only" id="trp-graph-title">Interactive branching graph</h2>
      <PreparationBand />
      <div className="trp-graph-headings" aria-hidden="true">
        <span>Route-defining operation</span>
        <span />
        <span><i>Evaluated object</i><i>Compatible metric family</i></span>
      </div>
      <div className="trp-graph-groups">
        {graphGroups.map((group) => (
          <section className={`trp-graph-group${highlightClass(highlight, group.routeIds)}`} key={group.operationRoute.operation}>
            <OperationNode route={group.operationRoute} routeIds={group.routeIds} highlight={highlight} />
            <div className="trp-branch" aria-hidden="true" />
            <div className="trp-graph-routes">
              {group.routes.map((route) => (
                <div className={`trp-graph-route${highlightClass(highlight, [route.id])}`} key={route.id} {...highlight.bind([route.id])}>
                  <ObjectNode route={route} highlight={highlight} compact />
                  <RouteArrow dependent={route.formDependent} />
                  <div className="trp-graph-metrics">
                    {route.metricIds.map((metricId) => <MetricNode compact dependent={route.formDependent} highlight={highlight} key={metricId} metricId={metricId} routeIds={routeIdsForMetric(metricId)} />)}
                    {route.formDependent ? <small>Form-dependent</small> : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}

function MatrixVariant({ highlight }: { highlight: Highlight }) {
  return (
    <section className="trp-variant trp-matrix" aria-labelledby="trp-matrix-title">
      <h2 className="sr-only" id="trp-matrix-title">Compact relationship matrix</h2>
      <PreparationBand />
      <div className="trp-matrix-table" role="table" aria-label="Representation operations, evaluated objects, and compatible metrics">
        <div className="trp-matrix-header" role="row">
          <span role="columnheader">Object-defining operation</span>
          <span role="columnheader">Evaluated object</span>
          <span role="columnheader">Compatible metric family</span>
        </div>
        {routes.map((route) => (
          <div className={`trp-matrix-row${highlightClass(highlight, [route.id])}`} key={route.id} role="row" {...highlight.bind([route.id])}>
            <div role="cell"><OperationNode compact route={route} routeIds={[route.id]} highlight={highlight} /></div>
            <div role="cell"><ObjectNode compact route={route} highlight={highlight} /></div>
            <div className="trp-matrix-metrics" role="cell">
              {route.metricIds.map((metricId) => <MetricNode compact dependent={route.formDependent} highlight={highlight} key={metricId} metricId={metricId} routeIds={routeIdsForMetric(metricId)} />)}
              {route.formDependent ? <small>Choice depends on retained form</small> : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function currentVariant(): VariantId {
  const value = new URLSearchParams(window.location.search).get('taxonomyVariant')
  return variants.some((variant) => variant.id === value) ? value as VariantId : 'columns'
}

function updateVariant(variant: VariantId) {
  const url = new URL(window.location.href)
  url.searchParams.set('taxonomyVariant', variant)
  window.history.replaceState(null, '', url)
}

function PrototypeSwitcher({ current, onChange }: { current: VariantId; onChange: (variant: VariantId) => void }) {
  const index = variants.findIndex((variant) => variant.id === current)
  const cycle = (direction: -1 | 1) => onChange(variants[(index + direction + variants.length) % variants.length].id)

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.matches('input, textarea, [contenteditable="true"]')) return
      if (event.key === 'ArrowLeft') cycle(-1)
      if (event.key === 'ArrowRight') cycle(1)
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })

  return (
    <div className="trp-switcher" role="group" aria-label="Taxonomy prototype variants">
      <button aria-label="Previous prototype variant" onClick={() => cycle(-1)} type="button">←</button>
      <span><small>PROTOTYPE</small>{variants[index].label}</span>
      <button aria-label="Next prototype variant" onClick={() => cycle(1)} type="button">→</button>
    </div>
  )
}

function Variant({ current, highlight }: { current: VariantId; highlight: Highlight }) {
  if (current === 'graph') return <GraphVariant highlight={highlight} />
  if (current === 'matrix') return <MatrixVariant highlight={highlight} />
  return <ColumnsVariant highlight={highlight} />
}

export function TaxonomyRelationshipsPrototype() {
  const [variant, setVariant] = useState<VariantId>(currentVariant)
  const highlight = useRouteHighlight()
  const style = useMemo(() => ({
    '--trp-representation': COLORS.population.PBULK,
    '--trp-metric': COLORS.metricGroup['Expression centroid'],
  }) as CSSProperties, [])

  const changeVariant = (next: VariantId) => {
    updateVariant(next)
    setVariant(next)
  }

  return (
    <>
      <section className="trp-shell" style={style} aria-label="Evaluation protocol taxonomy prototype">
        <InputStage />
        <Variant current={variant} highlight={highlight} />
        <DownstreamStages />
      </section>
      {import.meta.env.DEV ? <PrototypeSwitcher current={variant} onChange={changeVariant} /> : null}
    </>
  )
}
