import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { OntologyExplorerView } from './OntologyExplorerPage'
import type { OntologyReferenceData } from './ontologyReferenceTypes'

const fixture = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/ontology_reference.json'), 'utf8'),
) as OntologyReferenceData

describe('OntologyExplorerView', () => {
  it('renders the entity model with summary stats and design rationale by default', () => {
    const html = renderToStaticMarkup(<OntologyExplorerView data={fixture} />)
    expect(html).toContain('Evaluation-protocol ontology')
    expect(html).toContain('Schema v4.0')
    expect(html).toContain('ScholarlyRecord')
    expect(html).toContain('AtomicProtocol')
    expect(html).toContain('DEConstruction')
    expect(html).toContain('ReportingPipeline')
    expect(html).toContain(`${fixture.summary.canonical_metrics}`)
  })

  it('renders controlled vocabularies, matrix-band mappings, and Atlas deep links', () => {
    const html = renderToStaticMarkup(
      <OntologyExplorerView data={fixture} initialSection="vocabularies" />,
    )
    expect(html).toContain('Controlled vocabularies &amp; Atlas matrix bands')
    expect(html).toContain('exclude_own_target')
    expect(html).toContain('perturbation_responses_available')
    expect(html).toContain('#/atlas?intervention=all&amp;population=DE')
    expect(html).toContain('FM → NLE')
  })

  it('renders the 3-tier metric hierarchy with cross-condition Atlas deep links', () => {
    const html = renderToStaticMarkup(
      <OntologyExplorerView data={fixture} initialSection="metrics" />,
    )
    expect(html).toContain('Metric &amp; ranking-equivalence registries')
    expect(html).toContain('ranking_equivalence_family')
    expect(html).toContain('squared-error')
    expect(html).toContain('evaluationScope=cross-condition')
  })

  it('renders curated record walkthroughs with YAML, ribbon bands, and reporting pipelines', () => {
    const html = renderToStaticMarkup(
      <OntologyExplorerView data={fixture} initialSection="examples" />,
    )
    expect(html).toContain('Curated record walkthroughs')
    expect(html).toContain('Atlas matrix ribbon projection')
    expect(html).toContain('Metric resolution chain')
    expect(html).toContain('Consumed by ReportingPipeline')
    expect(html).toContain(fixture.examples[0].protocol_id)
  })
})
