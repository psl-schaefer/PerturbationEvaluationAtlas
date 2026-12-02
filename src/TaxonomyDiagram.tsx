// Evaluation protocol taxonomy diagram rendered on the Framework page.
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { TAXONOMY_COLORS } from './palette'
import './TaxonomyDiagram.css'

interface TaxonomyLink {
  id: string
  label: string
  href: string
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

const metrics: Record<string, TaxonomyLink> = {
  marginal: { id: 'marginal', label: 'Marginal distribution metrics', href: '#/framework/marginal-distribution-metrics' },
  joint: { id: 'joint', label: 'Joint distribution metrics', href: '#/framework/joint-distribution-metrics' },
  centroid: { id: 'centroid-metric', label: 'Centroid metrics', href: '#/framework/centroid-metrics' },
  composition: { id: 'composition-metric', label: 'Composition metrics', href: '#/framework/composition-metrics' },
  de: { id: 'de-metric', label: 'Differential-expression metrics', href: '#/framework/differential-expression-metrics' },
}

const fundamentalComparisonFormats: ComparisonFormat[] = [
  { id: 'single-cell-format', label: 'Single-cell distribution', source: 'Retain cells', metricIds: ['marginal', 'joint'] },
  { id: 'mean-vector-format', label: 'Pseudobulk', source: 'Aggregate expression', metricIds: ['centroid'] },
  { id: 'composition-format', label: 'Composition vector', source: 'Aggregate group proportions', metricIds: ['composition'] },
  { id: 'de-format', label: 'Differential-expression statistics', source: 'Contrast and test', metricIds: ['de'] },
]

interface TransformationRowDefinition {
  id: string
  sources: string[]
  operations: CoreOperation[]
  outputs: string[]
}

const featureSelectionRow: TransformationRowDefinition = {
  id: 'selection-weighting',
  sources: ['Single-cell distribution', 'Pseudobulk'],
  operations: featureSelectionOperations,
  outputs: ['Single-cell distribution', 'Pseudobulk'],
}

const transformationGroupLinks: Record<string, string> = {
  Normalization: '#/framework/normalization',
  'Feature selection & weighting': '#/framework/feature-selection',
  'Embedding & enrichment': '#/framework/embedding',
  'Population summarization': '#/framework/population-summarization',
  'Perturbation-effect isolation': '#/framework/effect-isolation',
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
    <section className="trp-downstream-cross" ref={cardRef} style={{ '--trp-color': TAXONOMY_COLORS.crossPerturbation } as CSSProperties}>
      <a className="trp-downstream-domain-label" href="#/framework/cross-perturbation" ref={labelRef}><span>Cross-perturbation</span><span>evaluation</span></a>
      <div className="trp-downstream-links-stacked"><a href="#/framework/retrieval-based-evaluation">Retrieval-based evaluation</a><a href="#/framework/effect-size-evaluation">Effect-size evaluation</a></div>
    </section>
  )
}

function ReportingStage({ cardRef, labelRef }: { cardRef?: RefObject<HTMLElement | null>; labelRef?: RefObject<HTMLAnchorElement | null> }) {
  return (
    <section className="trp-downstream-reporting" ref={cardRef} style={{ '--trp-color': TAXONOMY_COLORS.reporting } as CSSProperties}>
      <a className="trp-downstream-domain-label" href="#/framework/reporting" ref={labelRef}><span>Score transformation</span><span>&amp; reporting</span></a>
      <div className="trp-downstream-links-stacked">
        <a href="#/framework/baseline-normalization">Baseline normalization</a>
        <a href="#/framework/aggregation-reporting#perturbations-and-contexts">Aggregation</a>
        <a href="#/framework/aggregation-reporting#stratified-reporting">Stratification</a>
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

function CoreOperationLink({ operation, compact = false }: { operation: CoreOperation; compact?: boolean }) {
  return (
    <a className={`trp-core-operation${compact ? ' trp-core-operation-compact' : ''}`} href={operation.href}>
      <strong>{operation.label}</strong>
      {compact ? null : <span>{operation.description}</span>}
    </a>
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

function FeatureSelectionGroup() {
  const groupId = 'trp-operation-group-feature-selection-and-weighting'
  return (
    <section className="trp-transformation-group" aria-labelledby={groupId}>
      <div className="trp-transformation-group-title">
        <a href={transformationGroupLinks['Feature selection & weighting']} id={groupId}>Feature selection &amp; weighting</a>
      </div>
      <div className="trp-transformation-group-rows">
        <article className="trp-transformation-row trp-transformation-row-stacked-formats trp-transformation-row-with-arrows">
          <div className="trp-transformation-source">
            {featureSelectionRow.sources.map((source) => <span key={source}>{source}</span>)}
          </div>
          <RelationshipConnectors fromCount={featureSelectionRow.sources.length} markerId={`trp-${featureSelectionRow.id}-source-arrows`} toCount={featureSelectionRow.operations.length} />
          <div className="trp-transformation-operations">
            {featureSelectionRow.operations.map((operation) => <CoreOperationLink compact key={operation.id} operation={operation} />)}
          </div>
          <RelationshipConnectors fromCount={featureSelectionRow.operations.length} markerId={`trp-${featureSelectionRow.id}-output-arrows`} toCount={featureSelectionRow.outputs.length} />
          <div className="trp-transformation-outputs">
            {featureSelectionRow.outputs.map((output) => <span key={output}>{output}</span>)}
          </div>
        </article>
      </div>
    </section>
  )
}

function AggregationNetwork() {
  const outputs = ['Composition vector', 'Pseudobulk']
  return (
    <section className="trp-transformation-group" aria-labelledby="trp-network-aggregation-title">
      <div className="trp-transformation-group-title">
        <a href={transformationGroupLinks['Population summarization']} id="trp-network-aggregation-title">Population summarization</a>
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
        <a href={transformationGroupLinks['Perturbation-effect isolation']} id="trp-network-contrasting-title">Perturbation-effect isolation</a>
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
        <a href={transformationGroupLinks['Embedding & enrichment']} id="trp-network-feature-space-title">Embedding &amp; enrichment</a>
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

function FormatCompatibility({ format }: { format: ComparisonFormat }) {
  return (
    <article className="trp-format-compatibility">
      <div className="trp-format-label" role="note" tabIndex={0}>
        <strong>{format.label}</strong>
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

export type TaxonomyDiagramView = 'overview' | 'composable'

interface OverviewMetricFamily {
  id: string
  label: string
  examples: string
  href: string
}

const overviewMetricFamilies: OverviewMetricFamily[] = [
  {
    id: 'centroid',
    label: 'Centroid metrics',
    examples: 'L1 / L2 · Pearson / Spearman · Cosine',
    href: '#/framework/centroid-metrics',
  },
  {
    id: 'marginal',
    label: 'Marginal distribution',
    examples: "Welch's t · KS · Poisson / NB NLL",
    href: '#/framework/marginal-distribution-metrics',
  },
  {
    id: 'joint',
    label: 'Joint distribution',
    examples: 'Wasserstein · MMD · Energy',
    href: '#/framework/joint-distribution-metrics',
  },
  {
    id: 'composition',
    label: 'Composition metrics',
    examples: 'JSD · Aitchison · Total variation',
    href: '#/framework/composition-metrics',
  },
  {
    id: 'de',
    label: 'Differential expression',
    examples: 'F1 · AUROC / AUPRC · Top-K',
    href: '#/framework/differential-expression-metrics',
  },
]

const overviewPreprocessingSteps: Array<{ id: string; label: string; href: string }> = [
  { id: 'normalize', label: 'Normalization', href: '#/framework/normalization' },
  { id: 'select-weight', label: 'Feature selection & weighting', href: '#/framework/feature-selection' },
  { id: 'embed-enrich', label: 'Embedding & enrichment', href: '#/framework/embedding' },
]

function elbowPath(xStart: number, yStart: number, xEnd: number, yEnd: number): string {
  const dy = yEnd - yStart
  if (Math.abs(dy) < 1) {
    return `M${xStart} ${yEnd} L${xEnd} ${yEnd}`
  }
  const xMid = xStart + (xEnd - xStart) * 0.5
  const r = Math.min(5, Math.abs(dy) / 2, Math.max(0, (xMid - xStart) - 1), Math.max(0, (xEnd - xMid) - 1))
  const sign = dy > 0 ? 1 : -1
  return [
    `M${xStart} ${yStart}`,
    `H${xMid - r}`,
    `Q${xMid} ${yStart} ${xMid} ${yStart + sign * r}`,
    `V${yEnd - sign * r}`,
    `Q${xMid} ${yEnd} ${xMid + r} ${yEnd}`,
    `H${xEnd}`,
  ].join(' ')
}

function RefEdgeConnectors({
  fromRefs,
  toRefs,
  edges,
  markerId,
  className = '',
  stemTargetIndex,
  skipHeadTargets,
}: {
  fromRefs: ReadonlyArray<RefObject<HTMLElement | null>>
  toRefs: ReadonlyArray<RefObject<HTMLElement | null>>
  edges: ReadonlyArray<[number, number]>
  markerId: string
  className?: string
  stemTargetIndex?: number
  skipHeadTargets?: ReadonlyArray<number>
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const fallbackHeight = 360

  const [geom, setGeom] = useState(() => ({
    width: 26,
    height: fallbackHeight,
    fromCenters: Array.from({ length: fromRefs.length }, (_, i) => ((i + 0.5) / Math.max(1, fromRefs.length)) * fallbackHeight),
    toCenters: Array.from({ length: toRefs.length }, (_, i) => ((i + 0.5) / Math.max(1, toRefs.length)) * fallbackHeight),
  }))

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let active = true

    const measure = () => {
      if (!active || !wrapRef.current) return
      const rect = wrapRef.current.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      const measureList = (refs: ReadonlyArray<RefObject<HTMLElement | null>>) =>
        refs.map((ref, idx) => {
          const el = ref.current
          if (!el) return ((idx + 0.5) / Math.max(1, refs.length)) * rect.height
          const r = el.getBoundingClientRect()
          return r.height > 0 ? r.top + r.height / 2 - rect.top : ((idx + 0.5) / Math.max(1, refs.length)) * rect.height
        })

      const fromCenters = measureList(fromRefs)
      const toCenters = measureList(toRefs)
      if (stemTargetIndex !== undefined && fromRefs.length === 1 && toCenters[stemTargetIndex] !== undefined) {
        const sourceEl = fromRefs[0].current
        const targetY = toCenters[stemTargetIndex]
        if (sourceEl) {
          const sr = sourceEl.getBoundingClientRect()
          const minY = sr.top - rect.top + 14
          const maxY = sr.bottom - rect.top - 14
          fromCenters[0] = Math.min(maxY, Math.max(minY, targetY))
        } else {
          fromCenters[0] = targetY
        }
      }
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
      for (const ref of fromRefs) if (ref.current) observer.observe(ref.current)
      for (const ref of toRefs) if (ref.current) observer.observe(ref.current)
    }
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      active = false
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [fromRefs, toRefs, stemTargetIndex])

  const xStart = 0
  const xEnd = Math.max(xStart + 10, geom.width - 2)

  return (
    <div className={`trp-ov-connectors-wrap${className ? ` ${className}` : ''}`} ref={wrapRef} aria-hidden="true">
      <svg className="trp-ov-connectors" viewBox={`0 0 ${geom.width} ${geom.height}`}>
        {edges.map(([fromIndex, toIndex]) => {
          const yStart = geom.fromCenters[fromIndex] ?? geom.height / 2
          const yEnd = geom.toCenters[toIndex] ?? geom.height / 2
          const skipHead = skipHeadTargets?.includes(toIndex) ?? false
          return <path d={elbowPath(xStart, yStart, skipHead ? geom.width : xEnd, yEnd)} key={`${markerId}-${fromIndex}-${toIndex}`} />
        })}
        {edges.map(([, toIndex], edgeIndex) =>
          !(skipHeadTargets?.includes(toIndex)) &&
          edges.findLastIndex(([, target]) => target === toIndex) === edgeIndex ? (
            <path
              className="trp-relationship-arrowhead"
              d={chevronPath(xEnd, geom.toCenters[toIndex] ?? geom.height / 2, 'right')}
              key={`${markerId}-head-${toIndex}`}
            />
          ) : null,
        )}
      </svg>
      <RouteArrow className="trp-ov-mobile-arrow" />
    </div>
  )
}

function OverviewTaxonomyDiagram() {
  const prepRef = useRef<HTMLDivElement>(null)
  const summarizeRef = useRef<HTMLAnchorElement>(null)
  const singleCellRef = useRef<HTMLDivElement>(null)
  const proportionsRef = useRef<HTMLAnchorElement>(null)
  const deTestRef = useRef<HTMLAnchorElement>(null)

  const pseudobulkRef = useRef<HTMLDivElement>(null)
  const deltaRef = useRef<HTMLDivElement>(null)
  const compositionRef = useRef<HTMLDivElement>(null)
  const deStatsRef = useRef<HTMLDivElement>(null)

  const centroidMetricRef = useRef<HTMLAnchorElement>(null)
  const marginalMetricRef = useRef<HTMLAnchorElement>(null)
  const jointMetricRef = useRef<HTMLAnchorElement>(null)
  const compositionMetricRef = useRef<HTMLAnchorElement>(null)
  const deMetricRef = useRef<HTMLAnchorElement>(null)

  const metricsPanelRef = useRef<HTMLElement>(null)
  const crossCardRef = useRef<HTMLElement>(null)
  const reportingCardRef = useRef<HTMLElement>(null)

  const inputToRepRefs = useMemo(() => [singleCellRef], [])
  const inputToRepEdges = useMemo<ReadonlyArray<[number, number]>>(() => [[0, 0]], [])

  const prepFromRefs = useMemo(() => [prepRef], [])
  const prepToRefs = useMemo(() => [summarizeRef, singleCellRef, proportionsRef, deTestRef], [])
  const prepEdges = useMemo<ReadonlyArray<[number, number]>>(() => [[0, 0], [0, 1], [0, 2], [0, 3]], [])
  const prepSkipHeadTargets = useMemo<ReadonlyArray<number>>(() => [1], [])

  const repToMetricFromRefs = useMemo(
    () => [pseudobulkRef, deltaRef, singleCellRef, compositionRef, deStatsRef],
    [],
  )
  const repToMetricToRefs = useMemo(
    () => [centroidMetricRef, marginalMetricRef, jointMetricRef, compositionMetricRef, deMetricRef],
    [],
  )
  const repToMetricEdges = useMemo<ReadonlyArray<[number, number]>>(
    () => [[0, 0], [1, 0], [2, 1], [2, 2], [3, 3], [4, 4]],
    [],
  )

  const metricToDownstreamFromRefs = useMemo(() => [metricsPanelRef], [])
  const metricToDownstreamToRefs = useMemo(() => [crossCardRef, reportingCardRef], [])
  const metricToDownstreamEdges = useMemo<ReadonlyArray<[number, number]>>(() => [[0, 0], [0, 1]], [])

  const metricRefs = [centroidMetricRef, marginalMetricRef, jointMetricRef, compositionMetricRef, deMetricRef]

  return (
    <section className="trp-variant trp-ov-frame" aria-labelledby="trp-overview-title">
      <h2 className="sr-only" id="trp-overview-title">Evaluation protocol overview pipeline</h2>

      <div className="trp-ov-board">
        <section className="trp-ov-stage trp-ov-input" aria-label="Input data">
          <span className="trp-ov-stage-pill trp-ov-stage-pill-neutral">Input</span>
          <div className="trp-ov-input-cards">
            <div className="trp-ov-input-card">
              <strong>Observed</strong>
              <div className="trp-ov-input-pills">
                <span className="is-muted">Control</span>
                <span>Perturbed</span>
              </div>
            </div>
            <div className="trp-ov-input-card">
              <strong>Predicted</strong>
              <div className="trp-ov-input-pills">
                <span className="is-predicted">Perturbed</span>
              </div>
            </div>
          </div>
        </section>

        <RefEdgeConnectors
          className="trp-ov-inline-connectors"
          edges={inputToRepEdges}
          fromRefs={inputToRepRefs}
          markerId="trp-ov-input-rep"
          toRefs={inputToRepRefs}
        />

        <section className="trp-ov-stage trp-ov-representation" aria-label="Representation stage">
          <a className="trp-ov-stage-pill trp-ov-stage-pill-rep" href="#/framework/representation">
            Representation
          </a>
          <div className="trp-ov-rep-body">
            <div className="trp-ov-prep-box" ref={prepRef}>
              <span className="trp-ov-prep-label">Preprocessing</span>
              <div className="trp-ov-prep-steps">
                {overviewPreprocessingSteps.map((step, index) => (
                  <div className="trp-ov-prep-step-item" key={step.id}>
                    {index > 0 ? <span className="trp-ov-step-down" aria-hidden="true">↓</span> : null}
                    <a className="trp-ov-op-pill" href={step.href}>
                      {step.label}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <RefEdgeConnectors
              className="trp-ov-prep-connectors"
              edges={prepEdges}
              fromRefs={prepFromRefs}
              markerId="trp-ov-prep"
              skipHeadTargets={prepSkipHeadTargets}
              stemTargetIndex={1}
              toRefs={prepToRefs}
            />

            <div className="trp-ov-rep-tracks">
              <div className="trp-ov-track trp-ov-track-centroid">
                <div className="trp-ov-track-subrow">
                  <a className="trp-ov-op-pill" href="#/framework/population-summarization" ref={summarizeRef}>
                    Summarize
                  </a>
                  <RouteArrow className="trp-ov-mini-arrow" />
                  <div className="trp-ov-data-box" ref={pseudobulkRef}>
                    <strong>Pseudobulk</strong>
                  </div>
                </div>
                <div className="trp-ov-track-subrow trp-ov-track-subrow-bridge" aria-hidden="true">
                  <span className="trp-ov-step-down">↓</span>
                </div>
                <div className="trp-ov-track-subrow">
                  <a className="trp-ov-op-pill" href="#/framework/effect-isolation">
                    Reference centering
                  </a>
                  <RouteArrow className="trp-ov-mini-arrow" />
                  <div className="trp-ov-data-box" ref={deltaRef}>
                    <strong>Delta vector</strong>
                  </div>
                </div>
              </div>

              <div className="trp-ov-track trp-ov-track-sc">
                <RouteArrow className="trp-ov-mini-arrow trp-ov-sc-pass-arrow" />
                <div className="trp-ov-data-box" ref={singleCellRef}>
                  <strong>Single-cell matrix</strong>
                </div>
              </div>

              <div className="trp-ov-track trp-ov-track-comp">
                <a className="trp-ov-op-pill" href="#/framework/population-summarization" ref={proportionsRef}>
                  Group proportions
                </a>
                <RouteArrow className="trp-ov-mini-arrow" />
                <div className="trp-ov-data-box" ref={compositionRef}>
                  <strong>Composition</strong>
                </div>
              </div>

              <div className="trp-ov-track trp-ov-track-de">
                <a className="trp-ov-op-pill" href="#/framework/effect-isolation" ref={deTestRef}>
                  DE test
                </a>
                <RouteArrow className="trp-ov-mini-arrow" />
                <div className="trp-ov-data-box" ref={deStatsRef}>
                  <strong>DE statistics</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <RefEdgeConnectors
          className="trp-ov-rep-metric-connectors"
          edges={repToMetricEdges}
          fromRefs={repToMetricFromRefs}
          markerId="trp-ov-rep-metric"
          toRefs={repToMetricToRefs}
        />

        <section className="trp-ov-stage trp-ov-metrics" ref={metricsPanelRef} aria-label="Metrics stage">
          <a className="trp-ov-stage-pill trp-ov-stage-pill-metric" href="#/framework/metrics">
            Metrics
          </a>
          <div className="trp-ov-metric-list">
            {overviewMetricFamilies.map((family, index) => (
              <a className="trp-ov-metric-card" href={family.href} key={family.id} ref={metricRefs[index]}>
                <strong>{family.label}</strong>
                <span>{family.examples}</span>
              </a>
            ))}
          </div>
        </section>

        <RefEdgeConnectors
          className="trp-ov-downstream-connectors"
          edges={metricToDownstreamEdges}
          fromRefs={metricToDownstreamFromRefs}
          markerId="trp-ov-downstream"
          toRefs={metricToDownstreamToRefs}
        />

        <div className="trp-ov-downstream">
          <section
            className="trp-ov-stage trp-ov-cross"
            ref={crossCardRef}
            style={{ '--trp-color': TAXONOMY_COLORS.crossPerturbation } as CSSProperties}
            aria-label="Cross-perturbation evaluation"
          >
            <a className="trp-ov-stage-pill trp-ov-stage-pill-cross" href="#/framework/cross-perturbation">
              Cross-perturbation evaluation
            </a>
            <div className="trp-ov-downstream-cards">
              <a className="trp-ov-downstream-item" href="#/framework/retrieval-based-evaluation">
                <strong>Retrieval-based evaluation</strong>
              </a>
              <a className="trp-ov-downstream-item" href="#/framework/effect-size-evaluation">
                <strong>Effect-size evaluation</strong>
              </a>
            </div>
          </section>

          <div className="trp-ov-downstream-between" aria-hidden="true">
            <RouteArrow dependent />
          </div>

          <section
            className="trp-ov-stage trp-ov-reporting"
            ref={reportingCardRef}
            style={{ '--trp-color': TAXONOMY_COLORS.reporting } as CSSProperties}
            aria-label="Score transformation and reporting"
          >
            <a className="trp-ov-stage-pill trp-ov-stage-pill-reporting" href="#/framework/reporting">
              Score transformation &amp; reporting
            </a>
            <div className="trp-ov-downstream-cards">
              <a className="trp-ov-downstream-item" href="#/framework/baseline-normalization">
                <strong>Baseline normalization</strong>
              </a>
              <a className="trp-ov-downstream-item" href="#/framework/aggregation-reporting">
                <strong>Aggregation &amp; stratification</strong>
              </a>
            </div>
          </section>
        </div>
      </div>

      <footer className="trp-ov-legend">
        <div className="trp-ov-legend-items">
          <span><i className="trp-ov-swatch trp-ov-swatch-op" aria-hidden="true" /> Operation / design choice</span>
          <span><i className="trp-ov-swatch trp-ov-swatch-data" aria-hidden="true" /> Data representation</span>
          <span><i className="trp-ov-swatch trp-ov-swatch-opt" aria-hidden="true" /> Optional step / path</span>
        </div>
      </footer>
    </section>
  )
}

function ComposableTaxonomyDiagram() {
  const inputRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)

  return (
    <section className="trp-variant trp-stacked trp-group-box" aria-labelledby="trp-stacked-title">
      <h2 className="sr-only" id="trp-stacked-title">Composable protocol grammar</h2>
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
          <div className="trp-transformation-rows">
            <NormalizationNetwork />
            <FeatureSelectionGroup />
            <FeatureSpaceNetwork />
            <AggregationNetwork />
            <ContrastingNetwork />
          </div>
        </section>
      </div>

      <div className="trp-stacked-continuation" aria-hidden="true"><RouteArrow /></div>

      <div className="trp-stacked-metric-column">
        <div className="trp-stacked-column trp-stacked-comparison-column">
          <a className="trp-stacked-domain-label" href="#/framework/metrics">Metrics</a>
          <section className="trp-stacked-comparison" aria-labelledby="trp-stacked-comparison-title">
            <h3 className="sr-only" id="trp-stacked-comparison-title">Comparison formats and atomic metrics</h3>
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
        <StackedDownstreamStages />
      </div>
    </section>
  )
}

export function TaxonomyDiagram({
  view = 'overview',
}: {
  view?: TaxonomyDiagramView
}) {
  const style = useMemo(() => ({
    '--trp-representation': TAXONOMY_COLORS.representation,
    '--trp-metric': TAXONOMY_COLORS.metric,
  }) as CSSProperties, [])

  return (
    <section
      className={`trp-shell trp-shell-stacked${view === 'overview' ? ' trp-shell-overview' : ''}`}
      style={style}
      aria-label="Evaluation protocol taxonomy"
    >
      {view === 'overview' ? <OverviewTaxonomyDiagram /> : <ComposableTaxonomyDiagram />}
    </section>
  )
}
