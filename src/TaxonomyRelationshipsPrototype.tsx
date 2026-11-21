// Selected evaluation-taxonomy layout on the existing framework route.
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { COLORS } from './palette'
import './TaxonomyRelationshipsPrototype.css'

type RouteId = 'single-cell' | 'centroid' | 'composition' | 'delta' | 'de' | 'enrichment'
type VariantId = 'stacked-box' | 'stacked-rail' | 'stacked-band' | 'preserving-arrows' | 'preserving' | 'stacked' | 'typed' | 'grammar' | 'compatibility' | 'columns' | 'graph' | 'matrix' | 'stages'
type GroupTreatment = 'box' | 'rail' | 'band' | 'baseline'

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

interface CoreOperation extends TaxonomyLink {
  shortLabel: string
  description: string
}

interface ComparisonFormat {
  id: string
  label: string
  source: string
  metricIds: string[]
  conditional?: boolean
}

const coreOperations: CoreOperation[] = [
  { id: 'normalization', label: 'Normalization', shortLabel: 'Normalize', description: 'Change scale while retaining the format.', href: '#/framework/normalization' },
  { id: 'aggregation', label: 'Aggregation', shortLabel: 'Aggregate', description: 'Summarize cells, features, or groups.', href: '#/framework/population-summarization' },
  { id: 'contrasting', label: 'Perturbation effect isolation', shortLabel: 'Isolate perturbation effect', description: 'Express a response relative to a reference.', href: '#/framework/effect-isolation' },
  { id: 'feature-selection', label: 'Feature selection & weighting', shortLabel: 'Select / weight', description: 'Restrict or reweight the feature axis.', href: '#/framework/feature-selection' },
  { id: 'feature-transformation', label: 'Feature-space transformation', shortLabel: 'Transform feature space', description: 'Map genes to categorical, latent, or program-level features.', href: '#/framework/embedding' },
]

const normalizationOperations: CoreOperation[] = [
  { id: 'library-size-scaling', label: 'Library size scaling', shortLabel: 'Scale library size', description: 'Rescale profiles by their total library size.', href: '#/framework/normalization' },
  { id: 'variance-stabilizing-transformation', label: 'Variance stabilizing transformation', shortLabel: 'Stabilize variance', description: 'Transform values to reduce mean-dependent variance.', href: '#/framework/normalization' },
]

const featureSelectionOperations: CoreOperation[] = [
  { id: 'feature-selection', label: 'Feature selection', shortLabel: 'Select features', description: 'Restrict the feature axis.', href: '#/framework/feature-selection' },
]

const aggregationOperations: CoreOperation[] = [
  { id: 'composition-summarization', label: 'Composition summarization', shortLabel: 'Summarize composition', description: 'Calculate cell-group proportions.', href: '#/framework/population-summarization' },
  { id: 'expression-aggregation', label: 'Expression aggregation', shortLabel: 'Aggregate expression', description: 'Sum or average expression across cells.', href: '#/framework/population-summarization' },
]

const cellAnnotationOperation: CoreOperation = {
  id: 'cell-annotation',
  label: 'Cell annotation',
  shortLabel: 'Annotate cells',
  description: 'Assign cells to types or states before composition summarization.',
  href: '#/framework/cell-annotation',
}

const contrastingOperations: CoreOperation[] = [
  { id: 'reference-centering', label: 'Reference centering', shortLabel: 'Center on reference', description: 'Express an aggregate response relative to a reference.', href: '#/framework/effect-isolation' },
  { id: 'differential-expression-analysis', label: 'Differential expression analysis', shortLabel: 'Analyze differential expression', description: 'Test each feature against a reference population.', href: '#/framework/effect-isolation' },
]

const featureSpaceOperations: CoreOperation[] = [
  { id: 'embedding', label: 'Feature embedding', shortLabel: 'Embed features', description: 'Map features to latent coordinates.', href: '#/framework/embedding' },
  { id: 'enrichment-analysis', label: 'Enrichment analysis', shortLabel: 'Analyze enrichment', description: 'Map features to program or pathway scores.', href: '#/framework/enrichment-analysis' },
]

const preparation: TaxonomyLink[] = [
  { id: 'normalization', label: 'Normalization', href: '#/framework/normalization' },
  { id: 'feature-selection', label: 'Feature selection & weighting', href: '#/framework/feature-selection' },
  { id: 'embedding', label: 'Feature embedding', href: '#/framework/embedding' },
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

const comparisonFormats: ComparisonFormat[] = [
  { id: 'single-cell-format', label: 'Single-cell distribution', source: 'Retain cells', metricIds: ['marginal', 'joint'] },
  { id: 'mean-vector-format', label: 'Pseudobulk', source: 'Aggregate expression', metricIds: ['centroid'] },
  { id: 'composition-format', label: 'Composition vector', source: 'Aggregate group proportions', metricIds: ['composition'] },
  { id: 'de-format', label: 'Differential-expression statistics', source: 'Contrast and test', metricIds: ['de'] },
  { id: 'embedded-format', label: 'Latent-coordinate representation', source: 'Dimensionality reduction / feature embedding', metricIds: ['centroid', 'marginal', 'joint'], conditional: true },
  { id: 'program-format', label: 'Program / pathway scores', source: 'Enrichment analysis', metricIds: ['centroid', 'marginal', 'joint', 'de'], conditional: true },
]

const fundamentalComparisonFormats = comparisonFormats.slice(0, 4)

interface TransformationRowDefinition {
  id: string
  operationGroup?: string
  sources: string[]
  operations: CoreOperation[]
  outputs: string[]
}

const transformationRows: TransformationRowDefinition[] = [
  {
    id: 'library-size-scaling',
    operationGroup: 'Normalization',
    sources: ['Single-cell distribution', 'Pseudobulk'],
    operations: [normalizationOperations[0]],
    outputs: ['Single-cell distribution', 'Pseudobulk'],
  },
  {
    id: 'variance-stabilizing-transformation',
    operationGroup: 'Normalization',
    sources: ['Single-cell distribution', 'Pseudobulk'],
    operations: [normalizationOperations[1]],
    outputs: ['Single-cell distribution', 'Pseudobulk'],
  },
  {
    id: 'selection-weighting',
    operationGroup: 'Feature selection and weighting',
    sources: ['Single-cell distribution', 'Pseudobulk'],
    operations: featureSelectionOperations,
    outputs: ['Single-cell distribution', 'Pseudobulk'],
  },
  {
    id: 'aggregation',
    sources: ['Single-cell distribution'],
    operations: [coreOperations[1]],
    outputs: ['Composition vector', 'Pseudobulk'],
  },
  {
    id: 'reference-centering',
    operationGroup: 'Perturbation effect isolation',
    sources: ['Pseudobulk'],
    operations: [contrastingOperations[0]],
    outputs: ['Pseudobulk'],
  },
  {
    id: 'differential-expression-analysis',
    operationGroup: 'Perturbation effect isolation',
    sources: ['Single-cell distribution'],
    operations: [contrastingOperations[1]],
    outputs: ['Differential-expression statistics'],
  },
  {
    id: 'embedding',
    operationGroup: 'Feature-space transformation',
    sources: ['Single-cell distribution', 'Pseudobulk'],
    operations: [featureSpaceOperations[0]],
    outputs: ['Single-cell distribution', 'Pseudobulk'],
  },
  {
    id: 'enrichment-analysis',
    operationGroup: 'Feature-space transformation',
    sources: ['Single-cell distribution', 'Pseudobulk'],
    operations: [featureSpaceOperations[1]],
    outputs: ['Single-cell distribution', 'Pseudobulk'],
  },
]

const transformationOperationGroups = ['Normalization', 'Feature selection and weighting', 'Perturbation effect isolation', 'Feature-space transformation']
const transformationGroupLinks: Record<string, string> = {
  Normalization: '#/framework/normalization',
  'Feature selection and weighting': '#/framework/feature-selection',
  'Perturbation effect isolation': '#/framework/effect-isolation',
  'Feature-space transformation': '#/framework/embedding',
}
const transformationLayout = ['Normalization', 'Feature selection and weighting', 'aggregation', 'Perturbation effect isolation', 'Feature-space transformation']
const formatChangingLayout = ['aggregation', 'Perturbation effect isolation', 'Feature-space transformation']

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
    object: 'Pseudobulk',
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
    object: 'Differential-expression statistics',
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

const ARROW_HEAD_LEN = 4.5
const ARROW_HEAD_HALF = 3.5

function chevronPath(x: number, y: number, direction: 'right' | 'down' | 'up' = 'right'): string {
  if (direction === 'up') {
    return `M${x - ARROW_HEAD_HALF} ${y + ARROW_HEAD_LEN} L${x} ${y} L${x + ARROW_HEAD_HALF} ${y + ARROW_HEAD_LEN}`
  }
  if (direction === 'down') {
    return `M${x - ARROW_HEAD_HALF} ${y - ARROW_HEAD_LEN} L${x} ${y} L${x + ARROW_HEAD_HALF} ${y - ARROW_HEAD_LEN}`
  }
  return `M${x - ARROW_HEAD_LEN} ${y - ARROW_HEAD_HALF} L${x} ${y} L${x - ARROW_HEAD_LEN} ${y + ARROW_HEAD_HALF}`
}

function measureSlotCenters(container: Element | null, count: number, svgTop: number, fallbackHeight: number): number[] {
  if (container) {
    if (count === 1) {
      const rect = container.getBoundingClientRect()
      if (rect.height > 0) return [rect.top + rect.height / 2 - svgTop]
    }
    const children = Array.from(container.children)
    if (children.length === count) {
      const centers = children.map((child) => {
        const rect = child.getBoundingClientRect()
        return rect.top + rect.height / 2 - svgTop
      })
      if (centers.every((y) => Number.isFinite(y) && y > 0)) return centers
    }
  }
  return Array.from({ length: count }, (_, index) => ((index + 0.5) / count) * fallbackHeight)
}

function CrossPerturbationStage({ cardRef, labelRef }: { cardRef?: RefObject<HTMLElement | null>; labelRef?: RefObject<HTMLAnchorElement | null> }) {
  return (
    <section className="trp-downstream-cross" ref={cardRef} style={{ '--trp-color': COLORS.crossPerturbation['Relational Structure'] } as CSSProperties}>
      <a className="trp-downstream-domain-label" href="#/framework/cross-perturbation" ref={labelRef}><span>Cross-perturbation</span><span>evaluation</span></a>
      <div className="trp-downstream-links-stacked"><a href="#/framework/retrieval-based-evaluation">Retrieval-based evaluation</a><a href="#/framework/effect-size-evaluation">Effect-size evaluation</a></div>
    </section>
  )
}

function ReportingStage({ cardRef, labelRef }: { cardRef?: RefObject<HTMLElement | null>; labelRef?: RefObject<HTMLAnchorElement | null> }) {
  return (
    <section className="trp-downstream-reporting" ref={cardRef} style={{ '--trp-color': COLORS.featureSet.Curated } as CSSProperties}>
      <a className="trp-downstream-domain-label" href="#/framework/reporting" ref={labelRef}><span>Score transformation</span><span>&amp; reporting</span></a>
      <div className="trp-downstream-links-stacked">
        <a href="#/framework/baseline-normalization">Baseline normalization</a>
        <a href="#/framework/aggregation-reporting">Score aggregation</a>
        <a href="#/framework/aggregation-reporting">Result stratification</a>
      </div>
    </section>
  )
}

interface ForkGeometry {
  width: number
  height: number
  xMid: number
  xLeft: number
  xRight: number
  yEndLeft: number
  yEndRight: number
}

function StackedDownstreamFork({
  leftCardRef,
  leftLabelRef,
  rightCardRef,
  rightLabelRef,
}: {
  leftCardRef: RefObject<HTMLElement | null>
  leftLabelRef: RefObject<HTMLAnchorElement | null>
  rightCardRef: RefObject<HTMLElement | null>
  rightLabelRef: RefObject<HTMLAnchorElement | null>
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [geom, setGeom] = useState<ForkGeometry>({
    width: 522,
    height: 54,
    xMid: 261,
    xLeft: 123,
    xRight: 399,
    yEndLeft: 34,
    yEndRight: 34,
  })

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let active = true

    const measure = () => {
      if (!active || !wrapRef.current) return
      const wrapRect = wrapRef.current.getBoundingClientRect()
      if (wrapRect.width <= 0 || wrapRect.height <= 0) return

      const leftCard = leftCardRef.current?.getBoundingClientRect()
      const rightCard = rightCardRef.current?.getBoundingClientRect()
      const leftLabel = leftLabelRef.current?.getBoundingClientRect()
      const rightLabel = rightLabelRef.current?.getBoundingClientRect()

      const width = wrapRect.width
      const height = wrapRect.height
      const xMid = width / 2
      const xLeft = leftCard && leftCard.width > 0 ? leftCard.left + leftCard.width / 2 - wrapRect.left : width * 0.24
      const xRight = rightCard && rightCard.width > 0 ? rightCard.left + rightCard.width / 2 - wrapRect.left : width * 0.76
      const yEndLeft = leftLabel && leftLabel.height > 0 ? Math.max(22, leftLabel.top - wrapRect.top - 3) : height - 20
      const yEndRight = rightLabel && rightLabel.height > 0 ? Math.max(22, rightLabel.top - wrapRect.top - 3) : height - 20

      setGeom((prev) => (
        Math.abs(prev.width - width) < 0.5 &&
        Math.abs(prev.height - height) < 0.5 &&
        Math.abs(prev.xLeft - xLeft) < 0.5 &&
        Math.abs(prev.xRight - xRight) < 0.5 &&
        Math.abs(prev.yEndLeft - yEndLeft) < 0.5 &&
        Math.abs(prev.yEndRight - yEndRight) < 0.5
          ? prev
          : { width, height, xMid, xLeft, xRight, yEndLeft, yEndRight }
      ))
    }

    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (observer) {
      observer.observe(wrap)
      if (leftCardRef.current) observer.observe(leftCardRef.current)
      if (rightCardRef.current) observer.observe(rightCardRef.current)
      if (leftLabelRef.current) observer.observe(leftLabelRef.current)
      if (rightLabelRef.current) observer.observe(rightLabelRef.current)
    }
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      active = false
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [leftCardRef, leftLabelRef, rightCardRef, rightLabelRef])

  const r = 5
  const yBranch = Math.max(10, Math.min(16, Math.round(Math.min(geom.yEndLeft, geom.yEndRight) * 0.45)))

  return (
    <div className="trp-stacked-downstream-fork-wrap" ref={wrapRef} aria-hidden="true">
      <svg className="trp-stacked-downstream-fork" viewBox={`0 0 ${geom.width} ${geom.height}`}>
        <path d={`M${geom.xMid} 0 V${yBranch}`} />
        <path d={`M${geom.xMid} ${yBranch} H${geom.xLeft + r} Q${geom.xLeft} ${yBranch} ${geom.xLeft} ${yBranch + r} V${geom.yEndLeft}`} />
        <path d={`M${geom.xMid} ${yBranch} H${geom.xRight - r} Q${geom.xRight} ${yBranch} ${geom.xRight} ${yBranch + r} V${geom.yEndRight}`} />
        <path className="trp-svg-arrowhead" d={chevronPath(geom.xLeft, geom.yEndLeft, 'down')} />
        <path className="trp-svg-arrowhead" d={chevronPath(geom.xRight, geom.yEndRight, 'down')} />
      </svg>
      <RouteArrow className="trp-downstream-mobile-arrow" />
    </div>
  )
}

function StackedDownstreamStages() {
  const leftCardRef = useRef<HTMLElement>(null)
  const leftLabelRef = useRef<HTMLAnchorElement>(null)
  const rightCardRef = useRef<HTMLElement>(null)
  const rightLabelRef = useRef<HTMLAnchorElement>(null)

  return (
    <div className="trp-stacked-downstream-flow">
      <StackedDownstreamFork
        leftCardRef={leftCardRef}
        leftLabelRef={leftLabelRef}
        rightCardRef={rightCardRef}
        rightLabelRef={rightLabelRef}
      />
      <div className="trp-downstream trp-stacked-downstream-row">
        <RouteArrow className="trp-downstream-incoming-arrow" />
        <CrossPerturbationStage cardRef={leftCardRef} labelRef={leftLabelRef} />
        <RouteArrow className="trp-downstream-between-arrow" />
        <ReportingStage cardRef={rightCardRef} labelRef={rightLabelRef} />
      </div>
    </div>
  )
}

function RouteArrow({ className = '', dependent = false }: { className?: string; dependent?: boolean }) {
  return (
    <span className={`trp-arrow${dependent ? ' trp-arrow-dependent' : ''}${className ? ` ${className}` : ''}`} aria-hidden="true">
      <span className="trp-arrow-stem" />
      <svg className="trp-arrow-head trp-arrow-head-right" viewBox="0 0 8 10" width="8" height="10">
        <path d="M1.5 1.5 L6 5 L1.5 8.5" />
      </svg>
      <svg className="trp-arrow-head trp-arrow-head-down" viewBox="0 0 10 8" width="10" height="8">
        <path d="M1.5 1.5 L5 6 L8.5 1.5" />
      </svg>
    </span>
  )
}

function CompositionLoop({
  inputRef,
  outputRef,
}: {
  inputRef: RefObject<HTMLDivElement | null>
  outputRef: RefObject<HTMLDivElement | null>
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [geom, setGeom] = useState({ width: 608, height: 22, xIn: 79, xOut: 529 })

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    let active = true

    const measure = () => {
      if (!active || !svgRef.current) return
      const svgRect = svgRef.current.getBoundingClientRect()
      if (svgRect.width <= 0 || svgRect.height <= 0) return

      const inputRect = inputRef.current?.getBoundingClientRect()
      const outputRect = outputRef.current?.getBoundingClientRect()
      const width = svgRect.width
      const height = svgRect.height
      const xIn = inputRect && inputRect.width > 0 ? inputRect.left + inputRect.width / 2 - svgRect.left : width * 0.13
      const xOut = outputRect && outputRect.width > 0 ? outputRect.left + outputRect.width / 2 - svgRect.left : width * 0.87

      setGeom((prev) => (
        Math.abs(prev.width - width) < 0.5 &&
        Math.abs(prev.height - height) < 0.5 &&
        Math.abs(prev.xIn - xIn) < 0.5 &&
        Math.abs(prev.xOut - xOut) < 0.5
          ? prev
          : { width, height, xIn, xOut }
      ))
    }

    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (observer) {
      observer.observe(svg)
      if (inputRef.current) observer.observe(inputRef.current)
      if (outputRef.current) observer.observe(outputRef.current)
    }
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      active = false
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [inputRef, outputRef])

  const r = 5
  const yStart = 2
  const yBottom = Math.max(12, geom.height - 5)
  const yEnd = 3

  return (
    <svg className="trp-composition-loop" ref={svgRef} viewBox={`0 0 ${geom.width} ${geom.height}`} aria-hidden="true">
      <path d={`M${geom.xOut} ${yStart} V${yBottom - r} Q${geom.xOut} ${yBottom} ${geom.xOut - r} ${yBottom} H${geom.xIn + r} Q${geom.xIn} ${yBottom} ${geom.xIn} ${yBottom - r} V${yEnd}`} />
      <path className="trp-composition-loop-head" d={chevronPath(geom.xIn, yEnd, 'up')} />
    </svg>
  )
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
    evaluated: 'Pseudobulk',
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
    evaluated: 'Differential-expression statistics',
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
            <marker id="trp-stage-arrowhead" markerHeight="8" markerUnits="userSpaceOnUse" markerWidth="8" orient="auto" refX="7" refY="4" viewBox="0 0 8 8">
              <path d="M1 1 L7 4 L1 7" />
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

function CoreOperationLink({ operation, compact = false }: { operation: CoreOperation; compact?: boolean }) {
  return (
    <a className={`trp-core-operation${compact ? ' trp-core-operation-compact' : ''}`} href={operation.href}>
      <strong>{operation.label}</strong>
      {compact ? null : <span>{operation.description}</span>}
    </a>
  )
}

function TransformationRow({ row, showArrows = false }: { row: TransformationRowDefinition; showArrows?: boolean }) {
  return (
    <article className={`trp-transformation-row${row.sources.length > 1 ? ' trp-transformation-row-stacked-formats' : ''}${showArrows ? ' trp-transformation-row-with-arrows' : ''}`}>
      <div className="trp-transformation-source">
        {row.sources.map((source) => <span key={source}>{source}</span>)}
      </div>
      {showArrows ? <RelationshipConnectors fromCount={row.sources.length} markerId={`trp-${row.id}-source-arrows`} toCount={row.operations.length} /> : null}
      <div className="trp-transformation-operations">
        {row.operations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}
      </div>
      {showArrows ? <RelationshipConnectors fromCount={row.operations.length} markerId={`trp-${row.id}-output-arrows`} toCount={row.outputs.length} /> : null}
      <div className="trp-transformation-outputs">
        {row.outputs.map((output) => <span key={output}>{output}</span>)}
      </div>
    </article>
  )
}

function RelationshipConnectors({ edges, fromCount, markerId, toCount }: { edges?: Array<[number, number]>; fromCount: number; markerId: string; toCount: number }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const largestColumn = Math.max(fromCount, toCount)
  const fallbackHeight = largestColumn > 2 ? 83 : largestColumn > 1 ? 48 : 22

  const [geom, setGeom] = useState(() => ({
    width: 27,
    height: fallbackHeight,
    fromCenters: measureSlotCenters(null, fromCount, 0, fallbackHeight),
    toCenters: measureSlotCenters(null, toCount, 0, fallbackHeight),
  }))

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let active = true

    const measure = () => {
      if (!active || !wrapRef.current) return
      const rect = wrapRef.current.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const prev = wrapRef.current.previousElementSibling
      const next = wrapRef.current.nextElementSibling
      const fromCenters = measureSlotCenters(prev, fromCount, rect.top, rect.height)
      const toCenters = measureSlotCenters(next, toCount, rect.top, rect.height)
      const width = rect.width
      const height = rect.height

      setGeom((current) => {
        const sameDims = Math.abs(current.width - width) < 0.5 && Math.abs(current.height - height) < 0.5
        const sameFrom = current.fromCenters.length === fromCenters.length && current.fromCenters.every((v, i) => Math.abs(v - fromCenters[i]) < 0.5)
        const sameTo = current.toCenters.length === toCenters.length && current.toCenters.every((v, i) => Math.abs(v - toCenters[i]) < 0.5)
        return sameDims && sameFrom && sameTo ? current : { width, height, fromCenters, toCenters }
      })
    }

    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (observer) {
      observer.observe(wrap)
      if (wrap.parentElement) observer.observe(wrap.parentElement)
      if (wrap.previousElementSibling) observer.observe(wrap.previousElementSibling)
      if (wrap.nextElementSibling) observer.observe(wrap.nextElementSibling)
    }
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      active = false
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [fromCount, toCount])

  const relationships = edges ?? geom.fromCenters.flatMap((_, fromIndex) => geom.toCenters.map((__, toIndex) => [fromIndex, toIndex] as [number, number]))
  const xStart = 2
  const xEnd = Math.max(xStart + 8, geom.width - 2)
  const xLand = Math.max(xStart + 4, xEnd - 4.5)
  const cx1 = xStart + (xLand - xStart) * 0.45
  const cx2 = xStart + (xLand - xStart) * 0.55

  const connectorPaths = relationships.map(([fromIndex, toIndex]) => {
    const start = geom.fromCenters[fromIndex] ?? geom.height / 2
    const end = geom.toCenters[toIndex] ?? geom.height / 2
    const d = Math.abs(start - end) < 0.75
      ? `M${xStart} ${end} L${xEnd} ${end}`
      : `M${xStart} ${start} C${cx1} ${start} ${cx2} ${end} ${xLand} ${end} L${xEnd} ${end}`
    return { d, end, fromIndex, toIndex }
  })

  return (
    <div className="trp-relationship-connectors-wrap" ref={wrapRef} aria-hidden="true">
      <svg className="trp-relationship-connectors" viewBox={`0 0 ${geom.width} ${geom.height}`}>
        {connectorPaths.map(({ d, fromIndex, toIndex }) => <path d={d} key={`${markerId}-${fromIndex}-${toIndex}`} />)}
        {connectorPaths.map(({ end, toIndex }, relationshipIndex) => connectorPaths.findLastIndex((path) => path.toIndex === toIndex) === relationshipIndex
          ? <path className="trp-relationship-arrowhead" d={chevronPath(xEnd, end, 'right')} key={`${markerId}-head-${toIndex}`} />
          : null)}
      </svg>
      <RouteArrow className="trp-relationship-mobile-arrow" />
    </div>
  )
}

function NormalizationNetwork() {
  const formats = ['Single-cell distribution', 'Pseudobulk']
  return (
    <section className="trp-transformation-group" aria-labelledby="trp-network-normalization-title">
      <div className="trp-transformation-group-title">
        <a href={transformationGroupLinks.Normalization} id="trp-network-normalization-title">Normalization</a>
      </div>
      <article className="trp-normalization-network-row">
        <div className="trp-transformation-source">{formats.map((format) => <span key={format}>{format}</span>)}</div>
        <RelationshipConnectors fromCount={formats.length} markerId="trp-normalization-arrow-left" toCount={normalizationOperations.length} />
        <div className="trp-transformation-operations">{normalizationOperations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}</div>
        <RelationshipConnectors fromCount={normalizationOperations.length} markerId="trp-normalization-arrow-right" toCount={formats.length} />
        <div className="trp-transformation-outputs">{formats.map((format) => <span key={format}>{format}</span>)}</div>
      </article>
    </section>
  )
}

function AggregationNetwork() {
  const outputs = ['Composition vector', 'Pseudobulk']
  return (
    <section className="trp-transformation-group" aria-labelledby="trp-network-aggregation-title">
      <div className="trp-transformation-group-title">
        <a href="#/framework/population-summarization" id="trp-network-aggregation-title">Aggregation</a>
      </div>
      <article className="trp-normalization-network-row trp-aggregation-annotation-row">
        <div className="trp-transformation-source"><span>Single-cell distribution</span></div>
        <RelationshipConnectors fromCount={1} markerId="trp-cell-annotation-arrow-left" toCount={1} />
        <div className="trp-transformation-operations"><CoreOperationLink compact operation={cellAnnotationOperation} /></div>
        <RelationshipConnectors fromCount={1} markerId="trp-cell-annotation-arrow-right" toCount={1} />
        <div className="trp-transformation-outputs"><span>Single-cell distribution</span></div>
      </article>
      <article className="trp-normalization-network-row">
        <div className="trp-transformation-source"><span>Single-cell distribution</span></div>
        <RelationshipConnectors fromCount={1} markerId="trp-aggregation-arrow-left" toCount={aggregationOperations.length} />
        <div className="trp-transformation-operations">{aggregationOperations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}</div>
        <RelationshipConnectors edges={[[0, 0], [1, 1]]} fromCount={aggregationOperations.length} markerId="trp-aggregation-arrow-right" toCount={outputs.length} />
        <div className="trp-transformation-outputs">{outputs.map((output) => <span key={output}>{output}</span>)}</div>
      </article>
    </section>
  )
}

function ContrastingNetwork() {
  const sources = ['Single-cell distribution', 'Pseudobulk']
  const operations = [contrastingOperations[1], contrastingOperations[0]]
  const outputs = ['Differential-expression statistics', 'Pseudobulk']
  return (
    <section className="trp-transformation-group" aria-labelledby="trp-network-contrasting-title">
      <div className="trp-transformation-group-title">
        <a href={transformationGroupLinks['Perturbation effect isolation']} id="trp-network-contrasting-title">Perturbation effect isolation</a>
      </div>
      <article className="trp-normalization-network-row trp-contrasting-row">
        <div className="trp-transformation-source">{sources.map((source) => <span key={source}>{source}</span>)}</div>
        <RelationshipConnectors edges={[[0, 0], [0, 1], [1, 1]]} fromCount={sources.length} markerId="trp-contrasting-arrow-left" toCount={operations.length} />
        <div className="trp-transformation-operations">{operations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}</div>
        <RelationshipConnectors edges={[[0, 0], [1, 1]]} fromCount={operations.length} markerId="trp-contrasting-arrow-right" toCount={outputs.length} />
        <div className="trp-transformation-outputs">
          {outputs.map((output) => output === 'Differential-expression statistics'
            ? <span className="trp-de-statistics-output" key={output}>Differential-expression<br />statistics</span>
            : <span key={output}>{output}</span>)}
        </div>
      </article>
    </section>
  )
}

function FeatureSpaceNetwork() {
  const formats = ['Single-cell distribution', 'Pseudobulk']
  return (
    <section className="trp-transformation-group" aria-labelledby="trp-network-feature-space-title">
      <div className="trp-transformation-group-title">
        <a href={transformationGroupLinks['Feature-space transformation']} id="trp-network-feature-space-title">Feature-space transformation</a>
      </div>
      <article className="trp-normalization-network-row">
        <div className="trp-transformation-source">{formats.map((format) => <span key={format}>{format}</span>)}</div>
        <RelationshipConnectors fromCount={formats.length} markerId="trp-feature-space-arrow-left" toCount={featureSpaceOperations.length} />
        <div className="trp-transformation-operations">{featureSpaceOperations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}</div>
        <RelationshipConnectors fromCount={featureSpaceOperations.length} markerId="trp-feature-space-arrow-right" toCount={formats.length} />
        <div className="trp-transformation-outputs">{formats.map((format) => <span key={format}>{format}</span>)}</div>
      </article>
    </section>
  )
}

function TransformationRows({ aggregationNetwork = false, contrastingNetwork = false, featureSpaceNetwork = false, layout = transformationLayout, normalizationNetwork = false, showArrows = false }: { aggregationNetwork?: boolean; contrastingNetwork?: boolean; featureSpaceNetwork?: boolean; layout?: string[]; normalizationNetwork?: boolean; showArrows?: boolean }) {
  return (
    <div className="trp-transformation-rows">
      {layout.map((item) => {
        if (item === 'Normalization' && normalizationNetwork) return <NormalizationNetwork key={item} />
        if (item === 'aggregation' && aggregationNetwork) return <AggregationNetwork key={item} />
        if (item === 'Perturbation effect isolation' && contrastingNetwork) return <ContrastingNetwork key={item} />
        if (item === 'Feature-space transformation' && featureSpaceNetwork) return <FeatureSpaceNetwork key={item} />

        if (transformationOperationGroups.includes(item)) {
          const groupId = `trp-operation-group-${item.toLowerCase().replaceAll(' ', '-')}`
          return (
            <section className="trp-transformation-group" key={item} aria-labelledby={groupId}>
              <div className="trp-transformation-group-title">
                <a href={transformationGroupLinks[item]} id={groupId}>{item}</a>
              </div>
              <div className="trp-transformation-group-rows">
                {transformationRows.filter((row) => row.operationGroup === item).map((row) => <TransformationRow key={row.id} row={row} showArrows={showArrows} />)}
              </div>
            </section>
          )
        }

        const row = transformationRows.find((candidate) => candidate.id === item)
        return row ? <TransformationRow key={row.id} row={row} showArrows={showArrows} /> : null
      })}
    </div>
  )
}

function FormatPreservingOperations() {
  return (
    <section className="trp-preserving-operations" aria-labelledby="trp-preserving-operations-title">
      <h3 id="trp-preserving-operations-title">Format-preserving operations</h3>
      <div className="trp-preserving-headings" aria-hidden="true">
        <span>Applicable formats</span>
        <span>Atomic operation families</span>
      </div>
      <div className="trp-preserving-map">
        <div className="trp-preserving-formats">
          <span>Single-cell distribution</span>
          <span>Pseudobulk</span>
        </div>
        <div className="trp-preserving-families">
          <section aria-labelledby="trp-normalization-family-title">
            <strong id="trp-normalization-family-title">Normalization</strong>
            <div>{normalizationOperations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}</div>
          </section>
          <section aria-labelledby="trp-selection-family-title">
            <strong id="trp-selection-family-title">Feature selection &amp; weighting</strong>
            <div><CoreOperationLink compact operation={coreOperations[3]} /></div>
          </section>
        </div>
      </div>
    </section>
  )
}

function FormatReturnLane({ formats }: { formats: string[] }) {
  return (
    <div className="trp-format-return-lane" aria-label={`${formats.join(' and ')} retained`}>
      <span>
        <i aria-hidden="true">↩</i>
        <span className="sr-only">Applicable formats retained</span>
      </span>
    </div>
  )
}

function FormatPreservingArrowRows() {
  const formats = ['Single-cell distribution', 'Pseudobulk']
  return (
    <section className="trp-arrow-preserving-operations" aria-labelledby="trp-arrow-preserving-title">
      <h3 id="trp-arrow-preserving-title">Format-preserving operations</h3>
      <div className="trp-typed-headings trp-arrow-preserving-headings" aria-hidden="true">
        <span>Applicable formats</span>
        <span>Atomic operation</span>
        <span>Format retained</span>
      </div>
      <div className="trp-transformation-rows">
        <section className="trp-transformation-group" aria-labelledby="trp-arrow-normalization-title">
          <div className="trp-transformation-group-title">
            <strong id="trp-arrow-normalization-title">Normalization</strong>
          </div>
          <article className="trp-transformation-row trp-preserving-arrow-row">
            <div className="trp-transformation-source">{formats.map((format) => <span key={format}>{format}</span>)}</div>
            <div className="trp-transformation-operations">{normalizationOperations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}</div>
            <FormatReturnLane formats={formats} />
          </article>
        </section>
        <article className="trp-transformation-row trp-preserving-arrow-row">
          <div className="trp-transformation-source">{formats.map((format) => <span key={format}>{format}</span>)}</div>
          <div className="trp-transformation-operations"><CoreOperationLink compact operation={coreOperations[3]} /></div>
          <FormatReturnLane formats={formats} />
        </article>
      </div>
    </section>
  )
}

function FormatCompatibility({ format, compact = false, showSource = true }: { format: ComparisonFormat; compact?: boolean; showSource?: boolean }) {
  return (
    <article className={`trp-format-compatibility${compact ? ' trp-format-compatibility-compact' : ''}`}>
      <div className="trp-format-label" role="note" tabIndex={0}>
        <strong>{format.label}</strong>
        {showSource ? <span>{format.source}</span> : null}
      </div>
      {format.id === 'single-cell-format'
        ? <RelationshipConnectors fromCount={1} markerId="trp-single-cell-metric-arrows" toCount={format.metricIds.length} />
        : <RouteArrow dependent={format.conditional} />}
      <div className="trp-format-metrics">
        {format.metricIds.map((metricId) => <MetricNode compact dependent={format.conditional} key={metricId} metricId={metricId} />)}
      </div>
    </article>
  )
}

function TypedTransformationVariant() {
  return (
    <section className="trp-variant trp-typed" aria-labelledby="trp-typed-title">
      <h2 className="sr-only" id="trp-typed-title">Typed transformation map</h2>
      <section className="trp-operation-bank" aria-labelledby="trp-operation-bank-title">
        <div><strong id="trp-operation-bank-title">Composable operations</strong><span>Operations may be repeated and combined in different orders.</span></div>
        <nav aria-label="Core representation operations">
          {coreOperations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}
        </nav>
      </section>
      <div className="trp-typed-headings" aria-hidden="true"><span>Starting format</span><span>Operation</span><span>Resulting format or state</span></div>
      <TransformationRows />
      <section className="trp-typed-compatibility" aria-labelledby="trp-typed-compatibility-title">
        <div><strong id="trp-typed-compatibility-title">The comparison format determines compatible metrics</strong><span>Dashed links depend on whether the retained form is a vector, distribution, ranking, or set.</span></div>
        <div>{comparisonFormats.map((format) => <FormatCompatibility compact format={format} key={format.id} />)}</div>
      </section>
    </section>
  )
}

const protocolExamples = [
  { label: 'Normalize, then aggregate', steps: ['Cells', 'Normalization', 'Aggregation', 'Pseudobulk', 'Centroid metric'] },
  { label: 'Aggregate, then normalize', steps: ['Cells', 'Aggregation', 'Normalization', 'Pseudobulk', 'Centroid metric'] },
  { label: 'Contrast and test', steps: ['Perturbed + control cells', 'Perturbation effect isolation', 'Differential-expression statistics', 'DE metric'] },
]

function ProtocolGrammarVariant() {
  return (
    <section className="trp-variant trp-grammar" aria-labelledby="trp-grammar-title">
      <h2 className="sr-only" id="trp-grammar-title">Protocol grammar</h2>
      <section className="trp-grammar-rule" aria-label="Evaluation protocol construction rule">
        <div><small>START</small><strong>Inputs</strong><span>Observed and predicted</span></div>
        <RouteArrow />
        <div className="trp-grammar-operations"><small>ZERO OR MORE</small><strong>Operations</strong><nav>{coreOperations.map((operation) => <a href={operation.href} key={operation.id}>{operation.shortLabel}</a>)}</nav></div>
        <RouteArrow />
        <div><small>PAIR</small><strong>Comparison format</strong><span>Matched observed and predicted forms</span></div>
        <RouteArrow />
        <div><small>COMPARE</small><strong>Compatible metric</strong><span>Produces a score</span></div>
      </section>
      <section className="trp-grammar-examples" aria-labelledby="trp-grammar-examples-title">
        <div><strong id="trp-grammar-examples-title">Example protocol sentences</strong><span>Examples illustrate valid orders; they are not prescribed routes.</span></div>
        {protocolExamples.map((example) => (
          <article key={example.label}>
            <small>{example.label}</small>
            <div>{example.steps.map((step, index) => <span key={`${example.label}-${step}`}>{step}{index < example.steps.length - 1 ? <i aria-hidden="true">→</i> : null}</span>)}</div>
          </article>
        ))}
      </section>
      <section className="trp-grammar-formats" aria-labelledby="trp-grammar-formats-title">
        <strong id="trp-grammar-formats-title">Available comparison formats</strong>
        <div>{comparisonFormats.map((format) => <FormatCompatibility compact format={format} key={format.id} />)}</div>
      </section>
    </section>
  )
}

const metricColumnIds = ['centroid', 'marginal', 'joint', 'composition', 'de']

function CompatibilityMatrixVariant() {
  return (
    <section className="trp-variant trp-compatibility" aria-labelledby="trp-compatibility-title">
      <h2 className="sr-only" id="trp-compatibility-title">Transformation map and metric compatibility matrix</h2>
      <section className="trp-compact-map" aria-labelledby="trp-compact-map-title">
        <div><strong id="trp-compact-map-title">Operations transform representations</strong><span>Normalization and feature selection may modify any compatible representation.</span></div>
        <div className="trp-compact-modifiers">
          <CoreOperationLink compact operation={coreOperations[0]} />
          <CoreOperationLink compact operation={coreOperations[3]} />
        </div>
        <div className="trp-compact-map-rows">
          {transformationRows.slice(1).map((row) => (
            <article key={row.id}>
              <span>{row.sources.join(' · ')}</span>
              <div>{row.operations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}</div>
              <strong>{row.outputs.join(' · ')}</strong>
            </article>
          ))}
        </div>
      </section>
      <section className="trp-compatibility-matrix" aria-labelledby="trp-compatibility-matrix-title">
        <div className="trp-compatibility-intro"><strong id="trp-compatibility-matrix-title">Format–metric compatibility</strong><span><b>●</b> direct <b>◐</b> depends on retained form</span></div>
        <div className="trp-compatibility-table" role="table" aria-label="Compatibility between comparison formats and metric families">
          <div className="trp-compatibility-header" role="row">
            <span role="columnheader">Comparison format</span>
            {metricColumnIds.map((metricId) => <a href={metrics[metricId].href} key={metricId} role="columnheader">{metrics[metricId].label.replace(' metrics', '').replace('Differential-expression', 'DE')}</a>)}
          </div>
          {comparisonFormats.map((format) => (
            <div className="trp-compatibility-row" key={format.id} role="row">
              <span role="rowheader">{format.label}</span>
              {metricColumnIds.map((metricId) => {
                const compatible = format.metricIds.includes(metricId)
                const marker = compatible ? (format.conditional ? '◐' : '●') : ''
                const label = compatible ? `${format.label}: ${format.conditional ? 'form-dependent compatibility with' : 'compatible with'} ${metrics[metricId].label}` : `${format.label}: not directly compatible with ${metrics[metricId].label}`
                return <span aria-label={label} className={compatible ? (format.conditional ? 'is-conditional' : 'is-compatible') : ''} key={metricId} role="cell">{marker}</span>
              })}
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}

function StackedProtocolVariant({ groupTreatment = 'baseline' }: { groupTreatment?: GroupTreatment }) {
  const inputRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)

  return (
    <section className={`trp-variant trp-stacked trp-group-${groupTreatment}`} aria-labelledby="trp-stacked-title">
      <h2 className="sr-only" id="trp-stacked-title">Stacked protocol grammar</h2>
      <div className="trp-stacked-column trp-stacked-operations-column">
        <a className="trp-stacked-domain-label" href="#/framework/representation">Representation</a>
        <section className="trp-grammar-rule trp-stacked-rule" aria-label="Input representation transformed by a sequence of atomic operations into an output representation">
          <div ref={inputRef}><strong>Input representation</strong><span>Observed or predicted form</span></div>
          <RouteArrow />
          <div className="trp-grammar-operations">
            <div className="trp-grammar-operation-title"><strong>Atomic operations</strong><span>× N</span></div>
            <span>Composed sequentially</span>
          </div>
          <RouteArrow />
          <div ref={outputRef}><strong>Output representation</strong><span>Can feed the next operation</span></div>
          <CompositionLoop inputRef={inputRef} outputRef={outputRef} />
        </section>

        <section className="trp-stacked-transformations" aria-labelledby="trp-stacked-transformations-title">
          <h3 className="sr-only" id="trp-stacked-transformations-title">How operations transform representations</h3>
          <TransformationRows aggregationNetwork contrastingNetwork featureSpaceNetwork normalizationNetwork showArrows />
        </section>
      </div>

      <div className="trp-stacked-continuation" aria-hidden="true"><RouteArrow /></div>

      <div className="trp-stacked-metric-column">
        <div className="trp-stacked-column trp-stacked-comparison-column">
          <a className="trp-stacked-domain-label" href="#/framework/metrics">Metric</a>
          <section className="trp-stacked-comparison" aria-labelledby="trp-stacked-comparison-title">
            <h3 className="sr-only" id="trp-stacked-comparison-title">Comparison formats and atomic metrics</h3>
            <div className="trp-stacked-stage-header" aria-hidden="true">
              <div><strong>Comparison format</strong><span>Matched observed and predicted forms</span></div>
              <RouteArrow />
              <div className="trp-stacked-metric-stage"><strong>Atomic metrics</strong><span>Produce scores</span></div>
            </div>
            <div className="trp-stacked-format-grid">
              {fundamentalComparisonFormats.map((format) => <FormatCompatibility format={format} key={format.id} showSource={false} />)}
            </div>
          </section>
        </div>
        <StackedDownstreamStages />
      </div>
    </section>
  )
}

function FormatPreservingVariant() {
  return (
    <section className="trp-variant trp-stacked trp-preserving" aria-labelledby="trp-preserving-title">
      <h2 className="sr-only" id="trp-preserving-title">Format-preserving operation grammar</h2>
      <div className="trp-stacked-column trp-stacked-operations-column">
        <section className="trp-grammar-rule trp-stacked-rule" aria-label="Inputs and atomic operations">
          <div><strong>Input</strong><span>Observed perturbed and control cells; model predictions</span></div>
          <RouteArrow />
          <div className="trp-grammar-operations"><strong>Atomic operations</strong><nav>{coreOperations.map((operation) => <a href={operation.href} key={operation.id}>{operation.shortLabel}</a>)}</nav></div>
          <RouteArrow />
          <div><strong>Output</strong><span>Transformed observed and predicted forms</span></div>
        </section>

        <FormatPreservingOperations />

        <section className="trp-stacked-transformations trp-changing-transformations" aria-labelledby="trp-changing-transformations-title">
          <h3 id="trp-changing-transformations-title">Format-changing operations</h3>
          <div className="trp-typed-headings" aria-hidden="true"><span>Starting format</span><span>Atomic operation</span><span>Resulting format or state</span></div>
          <TransformationRows layout={formatChangingLayout} />
        </section>
      </div>

      <div className="trp-stacked-continuation" aria-hidden="true"><RouteArrow /></div>

      <div className="trp-stacked-column trp-stacked-comparison-column">
        <section className="trp-stacked-comparison" aria-labelledby="trp-preserving-comparison-title">
          <h3 className="sr-only" id="trp-preserving-comparison-title">Comparison formats and atomic metrics</h3>
          <div className="trp-stacked-stage-header" aria-hidden="true">
            <div><strong>Comparison format</strong><span>Matched observed and predicted forms</span></div>
            <RouteArrow />
            <div className="trp-stacked-metric-stage"><strong>Atomic metrics</strong><span>Produce scores</span></div>
          </div>
          <div className="trp-stacked-format-grid">
            {fundamentalComparisonFormats.map((format) => <FormatCompatibility format={format} key={format.id} />)}
          </div>
        </section>
      </div>
    </section>
  )
}

function FormatPreservingArrowVariant() {
  return (
    <section className="trp-variant trp-stacked trp-preserving-arrows" aria-labelledby="trp-preserving-arrows-title">
      <h2 className="sr-only" id="trp-preserving-arrows-title">Return-arrow operation grammar</h2>
      <div className="trp-stacked-column trp-stacked-operations-column">
        <section className="trp-grammar-rule trp-stacked-rule" aria-label="Inputs and atomic operations">
          <div><strong>Input</strong><span>Observed perturbed and control cells; model predictions</span></div>
          <RouteArrow />
          <div className="trp-grammar-operations"><strong>Atomic operations</strong><nav>{coreOperations.map((operation) => <a href={operation.href} key={operation.id}>{operation.shortLabel}</a>)}</nav></div>
          <RouteArrow />
          <div><strong>Output</strong><span>Transformed observed and predicted forms</span></div>
        </section>

        <FormatPreservingArrowRows />

        <section className="trp-stacked-transformations trp-changing-transformations" aria-labelledby="trp-arrow-changing-title">
          <h3 id="trp-arrow-changing-title">Format-changing operations</h3>
          <div className="trp-typed-headings" aria-hidden="true"><span>Starting format</span><span>Atomic operation</span><span>Resulting format or state</span></div>
          <TransformationRows layout={formatChangingLayout} />
        </section>
      </div>

      <div className="trp-stacked-continuation" aria-hidden="true"><RouteArrow /></div>

      <div className="trp-stacked-column trp-stacked-comparison-column">
        <section className="trp-stacked-comparison" aria-labelledby="trp-arrow-comparison-title">
          <h3 className="sr-only" id="trp-arrow-comparison-title">Comparison formats and atomic metrics</h3>
          <div className="trp-stacked-stage-header" aria-hidden="true">
            <div><strong>Comparison format</strong><span>Matched observed and predicted forms</span></div>
            <RouteArrow />
            <div className="trp-stacked-metric-stage"><strong>Atomic metrics</strong><span>Produce scores</span></div>
          </div>
          <div className="trp-stacked-format-grid">
            {fundamentalComparisonFormats.map((format) => <FormatCompatibility format={format} key={format.id} />)}
          </div>
        </section>
      </div>
    </section>
  )
}

function Variant({ current }: { current: VariantId }) {
  if (current === 'stacked-box') return <StackedProtocolVariant groupTreatment="box" />
  if (current === 'stacked-rail') return <StackedProtocolVariant groupTreatment="rail" />
  if (current === 'stacked-band') return <StackedProtocolVariant groupTreatment="band" />
  if (current === 'preserving-arrows') return <FormatPreservingArrowVariant />
  if (current === 'preserving') return <FormatPreservingVariant />
  if (current === 'stacked') return <StackedProtocolVariant />
  if (current === 'typed') return <TypedTransformationVariant />
  if (current === 'grammar') return <ProtocolGrammarVariant />
  if (current === 'compatibility') return <CompatibilityMatrixVariant />
  if (current === 'graph') return <GraphVariant />
  if (current === 'stages') return <StagesVariant />
  if (current === 'matrix') return <MatrixVariant />
  return <ColumnsVariant />
}

export function TaxonomyRelationshipsPrototype() {
  const style = useMemo(() => ({
    '--trp-representation': COLORS.population.PBULK,
    '--trp-metric': COLORS.metricGroup['Expression centroid'],
  }) as CSSProperties, [])

  return (
    <section className="trp-shell trp-shell-stacked" style={style} aria-label="Evaluation protocol taxonomy">
      <Variant current="stacked-box" />
    </section>
  )
}
