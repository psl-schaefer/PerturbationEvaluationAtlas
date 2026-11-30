import { useMemo, useState, type CSSProperties } from 'react'
import { MarkdownContent, PageContainer } from './content'
import { ontologyNodes, pageMarkdown, type OntologyNode } from './contentData'
import { NotFoundPage } from './NotFoundPage'
import { TAXONOMY_COLORS } from './palette'
import { TaxonomyDiagram, type TaxonomyDiagramView } from './TaxonomyDiagram'

type StageId = 'representation' | 'metrics' | 'cross-perturbation' | 'reporting'

interface TopicTreeNode {
  node: OntologyNode
  children: TopicTreeNode[]
}

const STAGE_ORDER: readonly StageId[] = [
  'representation',
  'metrics',
  'cross-perturbation',
  'reporting',
]

const STAGE_COLOR: Record<StageId, string> = {
  representation: TAXONOMY_COLORS.representation,
  metrics: TAXONOMY_COLORS.metric,
  'cross-perturbation': TAXONOMY_COLORS.crossPerturbation,
  reporting: TAXONOMY_COLORS.reporting,
}

function nodeHref(node: OntologyNode) {
  return `#/framework/${node.page}`
}

function buildStageTrees(nodes: OntologyNode[]): Map<StageId, TopicTreeNode> {
  const byParent = new Map<string | undefined, OntologyNode[]>()
  for (const node of nodes) {
    const list = byParent.get(node.parent) ?? []
    list.push(node)
    byParent.set(node.parent, list)
  }
  const wrap = (node: OntologyNode): TopicTreeNode => ({
    node,
    children: (byParent.get(node.id) ?? []).map(wrap),
  })
  const result = new Map<StageId, TopicTreeNode>()
  for (const root of byParent.get(undefined) ?? []) {
    if (STAGE_ORDER.includes(root.id as StageId)) {
      result.set(root.id as StageId, wrap(root))
    }
  }
  return result
}

function nodeMatches(node: OntologyNode, term: string): boolean {
  const sectionText = (node.sections ?? []).map((s) => `${s.label} ${s.summary}`).join(' ')
  return `${node.title} ${node.summary} ${node.category} ${sectionText}`.toLowerCase().includes(term)
}

function filterTree(tree: TopicTreeNode, term: string): TopicTreeNode | null {
  if (!term) return tree
  if (nodeMatches(tree.node, term)) return tree
  const filteredChildren = tree.children
    .map((child) => filterTree(child, term))
    .filter((child): child is TopicTreeNode => child !== null)
  if (filteredChildren.length === 0) return null
  return { node: tree.node, children: filteredChildren }
}

function TopicCard({
  item,
  highlighted,
  showChildren = true,
}: {
  item: TopicTreeNode
  highlighted?: boolean
  showChildren?: boolean
}) {
  const { node, children } = item
  const sections = node.sections ?? []
  const hasChildChips = showChildren && children.length > 0
  const hasSectionChips = !hasChildChips && sections.length > 0

  return (
    <article className={`framework-topic-card${highlighted ? ' is-wide-family' : ''}`}>
      <a className="framework-topic-card-head" href={nodeHref(node)}>
        <h4>
          {node.title}
          {node.draft ? <span className="framework-draft-badge">Draft</span> : null}
        </h4>
        <p>{node.summary}</p>
      </a>
      {hasChildChips ? (
        <ul className="framework-chip-list" aria-label={`Topics under ${node.title}`}>
          {children.map((child) => (
            <li key={child.node.id}>
              <a
                className="framework-topic-chip"
                href={nodeHref(child.node)}
                title={child.node.summary}
              >
                <span>{child.node.title}</span>
                {child.node.draft ? <span className="framework-draft-badge">Draft</span> : null}
              </a>
            </li>
          ))}
        </ul>
      ) : hasSectionChips ? (
        <ul className="framework-chip-list" aria-label={`Sections in ${node.title}`}>
          {sections.map((section) => (
            <li key={`${section.anchor}-${section.label}`}>
              <a
                className="framework-topic-chip"
                href={`${nodeHref(node)}#${section.anchor}`}
                title={section.summary}
              >
                <span>{section.label}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}

function StageBand({
  stageId,
  tree,
  isSearching,
}: {
  stageId: StageId
  tree: TopicTreeNode
  isSearching: boolean
}) {
  const style = { '--stage-accent': STAGE_COLOR[stageId] } as CSSProperties
  const isMetrics = stageId === 'metrics'
  const showSubtopicChips = isMetrics || isSearching
  const majorMetricFamilies = isMetrics
    ? tree.children.filter((c) => c.node.id === 'centroid-metrics' || c.node.id === 'differential-expression-metrics')
    : []
  const compactMetricFamilies = isMetrics
    ? tree.children.filter((c) => c.node.id !== 'centroid-metrics' && c.node.id !== 'differential-expression-metrics')
    : []

  return (
    <section
      className={`framework-stage-band framework-stage-${stageId}`}
      style={style}
      aria-labelledby={`stage-heading-${stageId}`}
    >
      <header className="framework-stage-header">
        <div>
          <h3 id={`stage-heading-${stageId}`}>
            <a href={nodeHref(tree.node)}>{tree.node.title}</a>
          </h3>
          <p>{tree.node.summary}</p>
        </div>
        <a className="framework-stage-overview-link" href={nodeHref(tree.node)}>
          Overview →
        </a>
      </header>

      {isMetrics ? (
        <div className="framework-metrics-layout">
          {majorMetricFamilies.length > 0 ? (
            <div className="framework-metrics-major">
              {majorMetricFamilies.map((family) => (
                <TopicCard key={family.node.id} item={family} highlighted showChildren={showSubtopicChips} />
              ))}
            </div>
          ) : null}
          {compactMetricFamilies.length > 0 ? (
            <div className="framework-metrics-compact">
              {compactMetricFamilies.map((family) => (
                <TopicCard key={family.node.id} item={family} showChildren={showSubtopicChips} />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <div className={`framework-stage-grid framework-stage-grid-${stageId}`}>
          {tree.children.map((child) => (
            <TopicCard key={child.node.id} item={child} showChildren={showSubtopicChips} />
          ))}
        </div>
      )}
    </section>
  )
}

export function FrameworkDirectory() {
  const [query, setQuery] = useState('')

  const stageTrees = useMemo(() => buildStageTrees(ontologyNodes), [])
  const term = query.trim().toLowerCase()

  const visibleStages = useMemo(() => {
    const out: Array<{ id: StageId; tree: TopicTreeNode }> = []
    for (const id of STAGE_ORDER) {
      const tree = stageTrees.get(id)
      if (!tree) continue
      const filtered = filterTree(tree, term)
      if (filtered) out.push({ id, tree: filtered })
    }
    return out
  }, [stageTrees, term])

  const representation = visibleStages.find((s) => s.id === 'representation')
  const metrics = visibleStages.find((s) => s.id === 'metrics')
  const downstream = visibleStages.filter(
    (s) => s.id === 'cross-perturbation' || s.id === 'reporting',
  )

  return (
    <section className="framework-directory" aria-labelledby="framework-index-heading">
      <div className="framework-directory-head">
        <div>
          <p className="page-kicker">Topic guides</p>
          <h2 id="framework-index-heading">Explore framework topics</h2>
        </div>
        <div className="framework-directory-controls">
          <label className="search-field">
            <span className="sr-only">Search framework topics</span>
            <input
              type="search"
              placeholder="Search topics or metrics…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
      </div>

      {visibleStages.length === 0 ? (
        <p className="framework-directory-empty">No framework topics match “{query}”.</p>
      ) : (
        <div className="framework-directory-bands">
          {representation ? (
            <StageBand stageId="representation" tree={representation.tree} isSearching={Boolean(term)} />
          ) : null}
          {metrics ? (
            <StageBand stageId="metrics" tree={metrics.tree} isSearching={Boolean(term)} />
          ) : null}
          {downstream.length > 0 ? (
            <div className={`framework-downstream-pair${downstream.length === 1 ? ' is-single' : ''}`}>
              {downstream.map((stage) => (
                <StageBand key={stage.id} stageId={stage.id} tree={stage.tree} isSearching={Boolean(term)} />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}

function TopicPage({ node }: { node: OntologyNode }) {
  const markdown = pageMarkdown(node.page)
  const parent = node.parent ? ontologyNodes.find((item) => item.id === node.parent) : undefined
  const children = ontologyNodes.filter((item) => item.parent === node.id)
  return (
    <PageContainer className="topic-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="#/framework">Evaluation Framework</a><span>/</span>{parent ? <><a href={nodeHref(parent)}>{parent.title}</a><span>/</span></> : null}<span>{node.title}</span></nav>
      {markdown ? <MarkdownContent markdown={markdown} /> : <><h1>{node.title}</h1><p>{node.summary}</p></>}
      {children.length ? <section className="related-pages"><h2>Explore this area</h2><div>{children.map((child) => <a key={child.id} href={nodeHref(child)}><strong>{child.title}</strong><span>{child.summary}</span></a>)}</div></section> : null}
    </PageContainer>
  )
}

export function FrameworkPage({ slug }: { slug?: string }) {
  const [diagramView, setDiagramView] = useState<TaxonomyDiagramView>('overview')

  if (slug) {
    const node = ontologyNodes.find((item) => item.page === slug)
    return node ? <TopicPage node={node} /> : <NotFoundPage />
  }
  return (
    <PageContainer className="framework-page">
      <header className="framework-taxonomy-header">
        <h1>Evaluation protocol taxonomy</h1>
        <div className="framework-stage-filters framework-view-toggle" role="group" aria-label="Taxonomy diagram view">
          <button
            type="button"
            className={diagramView === 'overview' ? 'is-active' : ''}
            aria-pressed={diagramView === 'overview'}
            onClick={() => setDiagramView('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            className={diagramView === 'composable' ? 'is-active' : ''}
            aria-pressed={diagramView === 'composable'}
            onClick={() => setDiagramView('composable')}
          >
            Composable
          </button>
        </div>
      </header>
      <TaxonomyDiagram view={diagramView} />
      <aside className="framework-ontology-callout" aria-labelledby="framework-ontology-heading">
        <div>
          <p className="page-kicker">Ontology reference</p>
          <h2 id="framework-ontology-heading">Explore the technical ontology</h2>
          <p>
            Inspect the underlying entity model, controlled vocabularies, how database fields project onto Atlas matrix bands, the metric &amp; ranking-equivalence registries, and annotated YAML walkthroughs.
          </p>
        </div>
        <a href="#/framework/ontology">Open Technical Ontology →</a>
      </aside>
      <FrameworkDirectory />
    </PageContainer>
  )
}
