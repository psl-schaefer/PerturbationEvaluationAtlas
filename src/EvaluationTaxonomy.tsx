import type { CSSProperties, ReactNode } from 'react'
import { COLORS } from './palette'
import './EvaluationTaxonomy.css'

interface TaxonomyLink {
  label: string
  href: string
}

interface EvaluatedObject {
  id: string
  label: string
  metrics: TaxonomyLink[]
}

const representationColor = COLORS.population.PBULK
const metricColor = COLORS.metricGroup['Expression centroid']

const featureChoices: TaxonomyLink[] = [
  { label: 'Normalization', href: '#/framework/normalization' },
  { label: 'Feature selection & weighting', href: '#/framework/feature-selection' },
  { label: 'Embedding', href: '#/framework/embedding' },
]

const responseChoices: TaxonomyLink[] = [
  { label: 'Population summarization', href: '#/framework/population-summarization' },
  { label: 'Perturbation-effect isolation', href: '#/framework/effect-isolation' },
  { label: 'Enrichment analysis', href: '#/framework/enrichment-analysis' },
]

const evaluatedObjects: EvaluatedObject[] = [
  {
    id: 'single-cell',
    label: 'Single-cell distribution',
    metrics: [
      { label: 'Marginal distribution metrics', href: '#/framework/marginal-distribution-metrics' },
      { label: 'Joint distribution metrics', href: '#/framework/joint-distribution-metrics' },
    ],
  },
  {
    id: 'centroid',
    label: 'Expression centroid / pseudobulk',
    metrics: [{ label: 'Centroid metrics', href: '#/framework/centroid-metrics' }],
  },
  {
    id: 'composition',
    label: 'Composition vector',
    metrics: [{ label: 'Composition metrics', href: '#/framework/composition-metrics' }],
  },
  {
    id: 'differential-expression',
    label: 'Differential-expression summary',
    metrics: [{ label: 'Differential-expression metrics', href: '#/framework/differential-expression-metrics' }],
  },
  { id: 'enrichment', label: 'Enrichment scores', metrics: [] },
]

function colorStyle(color: string): CSSProperties {
  return { '--taxonomy-color': color } as CSSProperties
}

function Connector() {
  return <div className="evaluation-taxonomy-connector" aria-hidden="true"><span /></div>
}

function ChoiceLink({ item }: { item: TaxonomyLink }) {
  return <a className="evaluation-taxonomy-node evaluation-taxonomy-operation" href={item.href} style={colorStyle(representationColor)}>{item.label}</a>
}

function MetricLink({ item }: { item: TaxonomyLink }) {
  return <a className="evaluation-taxonomy-node evaluation-taxonomy-metric" href={item.href} style={colorStyle(metricColor)}>{item.label}</a>
}

function StageHeading({ eyebrow, id, children }: { eyebrow: string; id: string; children: ReactNode }) {
  return <div className="evaluation-taxonomy-stage-heading"><p>{eyebrow}</p><h2 id={id}>{children}</h2></div>
}

function InputStage() {
  return (
    <section className="evaluation-taxonomy-stage evaluation-taxonomy-input" aria-labelledby="taxonomy-input-heading">
      <StageHeading eyebrow="Input" id="taxonomy-input-heading">Observed and predicted responses</StageHeading>
      <div className="evaluation-taxonomy-input-node" style={colorStyle(COLORS.population.SC)}>
        <strong>Observed response</strong>
        <span>Experimental single-cell perturbation data.</span>
      </div>
      <div className="evaluation-taxonomy-input-node" style={colorStyle(COLORS.population.SC)}>
        <strong>Predicted response</strong>
        <span>A model prediction in any supported form.</span>
      </div>
    </section>
  )
}

function RepresentationStage() {
  return (
    <section className="evaluation-taxonomy-stage evaluation-taxonomy-primary-stage" aria-labelledby="taxonomy-representation-heading" style={colorStyle(representationColor)}>
      <StageHeading eyebrow="Representation" id="taxonomy-representation-heading">Construct comparable response representations</StageHeading>
      <div className="evaluation-taxonomy-choice-groups">
        <div className="evaluation-taxonomy-choice-group">
          <p>Feature preparation</p>
          <div>{featureChoices.map((item) => <ChoiceLink item={item} key={item.href} />)}</div>
        </div>
        <div className="evaluation-taxonomy-choice-group">
          <p>Response construction</p>
          <div>{responseChoices.map((item) => <ChoiceLink item={item} key={item.href} />)}</div>
        </div>
      </div>
      <p className="evaluation-taxonomy-subheading">Evaluated objects</p>
      <div className="evaluation-taxonomy-object-list">
        {evaluatedObjects.map((item) => (
          <div className="evaluation-taxonomy-object-row" key={item.id}>
            <div className="evaluation-taxonomy-node evaluation-taxonomy-object" style={colorStyle(representationColor)}>{item.label}</div>
            {item.id === 'enrichment' ? <span className="evaluation-taxonomy-badges" aria-label="Enrichment can use single-cell, pseudobulk, or differential-expression inputs"><i>SC</i><i>PBULK</i><i>DE</i></span> : null}
          </div>
        ))}
      </div>
    </section>
  )
}

function MetricStage() {
  return (
    <section className="evaluation-taxonomy-stage evaluation-taxonomy-primary-stage" aria-labelledby="taxonomy-metric-heading" style={colorStyle(metricColor)}>
      <StageHeading eyebrow="Metrics" id="taxonomy-metric-heading">Compare matched representations</StageHeading>
      <div className="evaluation-taxonomy-metric-context">Choose a metric family compatible with the evaluated object.</div>
      <p className="evaluation-taxonomy-subheading">Compatible metric families</p>
      <div className="evaluation-taxonomy-metric-list">
        {evaluatedObjects.map((item) => (
          <div className="evaluation-taxonomy-metric-row" key={item.id}>
            {item.metrics.length
              ? item.metrics.map((metric) => <MetricLink item={metric} key={metric.href} />)
              : <p>Depends on whether enrichment scores are vectors, distributions, rankings, or sets.</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

function DownstreamStages() {
  return (
    <div className="evaluation-taxonomy-downstream">
      <section style={colorStyle(COLORS.crossPerturbation['Relational Structure'])}>
        <p>Across perturbations</p>
        <h2><a href="#/framework/cross-perturbation">Cross-perturbation evaluation</a></h2>
        <div><a href="#/framework/retrieval-based-evaluation">Retrieval-based</a><a href="#/framework/effect-size-evaluation">Effect-size</a></div>
      </section>
      <section style={colorStyle(COLORS.featureSet.Curated)}>
        <p>From scores to results</p>
        <h2><a href="#/framework/reporting">Score transformation & reporting</a></h2>
        <div><a href="#/framework/baseline-normalization">Baseline normalization</a><a href="#/framework/aggregation-reporting">Aggregation & stratification</a></div>
      </section>
    </div>
  )
}

export function EvaluationTaxonomy() {
  return (
    <section className="evaluation-taxonomy" aria-label="Evaluation protocol taxonomy">
      <InputStage />
      <Connector />
      <RepresentationStage />
      <Connector />
      <MetricStage />
      <Connector />
      <DownstreamStages />
    </section>
  )
}
