// PROTOTYPE: four relationship layouts on the existing framework route, selected by ?taxonomyVariant=.
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { COLORS } from './palette'
import './TaxonomyRelationshipsPrototype.css'

type RouteId = 'single-cell' | 'centroid' | 'composition' | 'delta' | 'de' | 'enrichment'
type VariantId = 'columns' | 'graph' | 'matrix' | 'stages'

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
  { id: 'stages', label: 'Two-stage representations' },
  { id: 'matrix', label: 'Relationship matrix' },
]

const preparation: TaxonomyLink[] = [
  { id: 'normalization', label: 'Normalization', href: '#/framework/normalization' },
  { id: 'feature-selection', label: 'Feature selection & weighting', href: '#/framework/feature-selection' },
  { id: 'embedding', label: 'Embedding', href: '#/framework/embedding' },
]

const enrichmentAnalysis: TaxonomyLink = {
  id: 'enrichment-analysis',
  label: 'Enrichment analysis',
  href: '#/framework/enrichment-analysis',
}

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
    operation: 'Differential expression testing',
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

function PreparationBand({ graph = false }: { graph?: boolean }) {
  const items = graph ? [...preparation, enrichmentAnalysis] : preparation
  return (
    <section className={`trp-preparation${graph ? ' trp-preparation-graph' : ''}`} aria-label={graph ? 'Cross-cutting representation operations' : 'Optional feature preparation'}>
      <div>
        <strong>{graph ? 'Cross-cutting representation operations' : 'Optional feature preparation'}</strong>
        <span>{graph ? 'Can be applied before or after population summarization; they do not define a single route.' : 'May precede any route; these choices do not determine the evaluated object.'}</span>
      </div>
      <nav aria-label={graph ? 'Cross-cutting representation operations' : 'Feature preparation choices'}>
        {items.map((item) => <a href={item.href} key={item.id}>{item.label}</a>)}
      </nav>
    </section>
  )
}

function OperationNode({ route, compact = false }: { route: RouteDefinition; compact?: boolean }) {
  const className = `trp-operation${compact ? ' trp-node-compact' : ''}`
  const content = <><strong>{route.operation}</strong>{route.operationDetail ? <span>{route.operationDetail}</span> : null}</>
  return route.operationHref
    ? <a className={className} href={route.operationHref}>{content}</a>
    : <div className={className}>{content}</div>
}

function ObjectNode({ route, compact = false }: { route: RouteDefinition; compact?: boolean }) {
  const metricLabels = route.metricIds.map((id) => metrics[id].label).join(', ')
  const label = `${route.object}. Produced through ${route.operation}. Compatible with ${metricLabels}${route.formDependent ? ', depending on retained form' : ''}.`
  return (
    <div
      aria-label={label}
      className={`trp-object${compact ? ' trp-node-compact' : ''}`}
      role="note"
      tabIndex={0}
    >
      {route.object}
    </div>
  )
}

function MetricNode({ metricId, dependent = false, compact = false }: { metricId: string; dependent?: boolean; compact?: boolean }) {
  const metric = metrics[metricId]
  return (
    <a
      className={`trp-metric${dependent ? ' trp-dependent' : ''}${compact ? ' trp-node-compact' : ''}`}
      href={metric.href}
    >
      {metric.label}
    </a>
  )
}

function InputStage() {
  return (
    <section className="trp-input" aria-label="Inputs">
      <p>Inputs</p>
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

function ColumnsVariant() {
  return (
    <section className="trp-variant trp-columns" aria-labelledby="trp-columns-title">
      <h2 className="sr-only" id="trp-columns-title">Aligned route columns</h2>
      <PreparationBand />
      <div className="trp-column-headings" aria-hidden="true"><span>Object-defining operation</span><span>Evaluated object</span><span>Compatible metric family</span></div>
      <div className="trp-route-columns">
        {routes.map((route) => (
          <article className="trp-route-card" key={route.id}>
            <OperationNode route={route} compact />
            <RouteArrow />
            <ObjectNode route={route} compact />
            <RouteArrow dependent={route.formDependent} />
            <div className="trp-route-metrics">
              {route.metricIds.map((metricId) => <MetricNode compact dependent={route.formDependent} key={metricId} metricId={metricId} />)}
              {route.formDependent ? <small>Depends on retained form</small> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

const graphGroups: Array<{ operationRoute: RouteDefinition; routes: RouteDefinition[] }> = [
  { operationRoute: routes[0], routes: [routes[0]] },
  { operationRoute: { ...routes[1], operationDetail: 'Global, group, or composition summary' }, routes: [routes[1], routes[2]] },
  { operationRoute: { ...routes[3], operation: 'Perturbation-effect isolation', operationDetail: 'Reference centering or differential expression testing' }, routes: [routes[3], routes[4]] },
]

function GraphVariant() {
  return (
    <section className="trp-variant trp-graph" aria-labelledby="trp-graph-title">
      <h2 className="sr-only" id="trp-graph-title">Branching graph</h2>
      <PreparationBand graph />
      <div className="trp-graph-stage-labels" aria-hidden="true">
        <span>Representation</span>
        <span>Metric</span>
      </div>
      <div className="trp-graph-headings" aria-hidden="true">
        <span>Route-defining operation</span>
        <span />
        <span>Evaluated object</span>
        <span />
        <span>Compatible metric family</span>
      </div>
      <div className="trp-graph-groups">
        {graphGroups.map((group) => (
          <section className="trp-graph-group" key={group.operationRoute.operation}>
            <OperationNode route={group.operationRoute} />
            <div className="trp-branch" aria-hidden="true" />
            <div className="trp-graph-routes">
              {group.routes.map((route) => (
                <div className="trp-graph-route" key={route.id}>
                  <ObjectNode route={route} compact />
                  <RouteArrow dependent={route.formDependent} />
                  <div className="trp-graph-metrics">
                    {route.metricIds.map((metricId) => <MetricNode compact dependent={route.formDependent} key={metricId} metricId={metricId} />)}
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

interface StageRoute {
  id: string
  source: string
  sourceDetail: string
  transition: string
  transitionHref?: string
  evaluated: string
  metricIds: string[]
}

const stageRoutes: StageRoute[] = [
  {
    id: 'single-cell-direct',
    source: 'Single-cell distribution',
    sourceDetail: 'Retain cells',
    transition: 'Direct evaluation',
    evaluated: 'Single-cell distribution',
    metricIds: ['marginal', 'joint'],
  },
  {
    id: 'aggregate-direct',
    source: 'Single-cell distribution',
    sourceDetail: 'Cell-level response',
    transition: 'Population summarization',
    transitionHref: '#/framework/population-summarization',
    evaluated: 'Aggregate expression profile / pseudobulk',
    metricIds: ['centroid'],
  },
  {
    id: 'reference-centered',
    source: 'Single-cell distribution or aggregate profile',
    sourceDetail: 'Either representation',
    transition: 'Reference centering',
    transitionHref: '#/framework/effect-isolation',
    evaluated: 'Reference-centered vector',
    metricIds: ['centroid'],
  },
  {
    id: 'de-testing',
    source: 'Single-cell distribution or aggregate profile',
    sourceDetail: 'Cell-level or pseudobulk comparison',
    transition: 'Differential expression testing',
    transitionHref: '#/framework/effect-isolation',
    evaluated: 'Differential-expression summary',
    metricIds: ['de'],
  },
  {
    id: 'composition-direct',
    source: 'Single-cell distribution',
    sourceDetail: 'Cell-level response',
    transition: 'Population summarization',
    transitionHref: '#/framework/population-summarization',
    evaluated: 'Composition vector',
    metricIds: ['composition'],
  },
]

function StageObject({ children, detail }: { children: string; detail?: string }) {
  return (
    <div className="trp-stage-object" role="note" tabIndex={0}>
      <strong>{children}</strong>
      {detail ? <span>{detail}</span> : null}
    </div>
  )
}

function StageOperation({ href, children }: { href?: string; children: string }) {
  return href
    ? <a className="trp-stage-operation" href={href}>{children}</a>
    : <div className="trp-stage-operation trp-stage-operation-direct">{children}</div>
}

function StagesVariant() {
  const transformations = [...preparation, enrichmentAnalysis]
  return (
    <section className="trp-variant trp-stages" aria-labelledby="trp-stages-title">
      <h2 className="sr-only" id="trp-stages-title">Two-stage representation flow</h2>
      <section className="trp-stage-transformations" aria-label="Representation operations that may act at either stage">
        <div>
          <strong>Representation operations at either stage</strong>
          <span>Each may modify or create a representation before or after population summarization.</span>
        </div>
        <nav aria-label="Multi-stage representation operations">
          {transformations.map((item) => <a href={item.href} key={item.id}>{item.label}</a>)}
        </nav>
        <div className="trp-stage-scope" aria-hidden="true">
          <span>Input → within-condition representation</span>
          <span>Within-condition → evaluated representation</span>
        </div>
      </section>
      <div className="trp-stage-headings" aria-hidden="true">
        <span>Within-condition representation</span>
        <span />
        <span>Evaluation operation</span>
        <span />
        <span>Evaluated representation</span>
        <span />
        <span>Compatible metric family</span>
      </div>
      <div className="trp-stage-routes">
        <svg className="trp-stage-continuation" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker id="trp-stage-arrowhead" markerHeight="5" markerWidth="5" orient="auto" refX="4.5" refY="2.5">
              <path d="M 0 0 L 5 2.5 L 0 5 Z" />
            </marker>
          </defs>
          <path d="M 42 30 H 44 V 50 H 42" markerEnd="url(#trp-stage-arrowhead)" />
        </svg>
        {stageRoutes.map((route) => (
          <article className="trp-stage-route" key={route.id}>
            <StageObject detail={route.sourceDetail}>{route.source}</StageObject>
            <RouteArrow />
            <StageOperation href={route.transitionHref}>{route.transition}</StageOperation>
            <RouteArrow />
            <StageObject>{route.evaluated}</StageObject>
            <RouteArrow />
            <div className="trp-stage-metrics">
              {route.metricIds.map((metricId) => <MetricNode compact key={metricId} metricId={metricId} />)}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function MatrixVariant() {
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
          <div className="trp-matrix-row" key={route.id} role="row">
            <div role="cell"><OperationNode compact route={route} /></div>
            <div role="cell"><ObjectNode compact route={route} /></div>
            <div className="trp-matrix-metrics" role="cell">
              {route.metricIds.map((metricId) => <MetricNode compact dependent={route.formDependent} key={metricId} metricId={metricId} />)}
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

function Variant({ current }: { current: VariantId }) {
  if (current === 'graph') return <GraphVariant />
  if (current === 'stages') return <StagesVariant />
  if (current === 'matrix') return <MatrixVariant />
  return <ColumnsVariant />
}

export function TaxonomyRelationshipsPrototype() {
  const [variant, setVariant] = useState<VariantId>(currentVariant)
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
        <Variant current={variant} />
        <DownstreamStages />
      </section>
      {import.meta.env.DEV ? <PrototypeSwitcher current={variant} onChange={changeVariant} /> : null}
    </>
  )
}
