import { useMemo, useState } from 'react'
import { MarkdownContent, PageContainer } from './content'
import { ontologyNodes, pageMarkdown, type OntologyNode } from './contentData'

const CATEGORY_ORDER = ['Representation', 'Metrics', 'Cross-perturbation', 'Reporting', 'Assessment']

function nodeHref(node: OntologyNode) {
  return `#/framework/${node.page}`
}

function OntologyMap() {
  return (
    <div className="ontology-map" aria-label="Interactive evaluation framework">
      {CATEGORY_ORDER.map((category, categoryIndex) => {
        const nodes = ontologyNodes.filter((node) => node.category === category && (!node.parent || ontologyNodes.find((parent) => parent.id === node.parent)?.category !== category))
        return (
          <section key={category} className={`ontology-stage stage-${categoryIndex + 1}`}>
            <p>{categoryIndex + 1 < 5 ? String(categoryIndex + 1).padStart(2, '0') : '05'}</p>
            <h2>{category}</h2>
            <div>
              {nodes.map((node) => <a key={node.id} href={nodeHref(node)}><strong>{node.title}</strong><span>{node.summary}</span></a>)}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function FrameworkTree() {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return ontologyNodes.filter((node) => !term || `${node.title} ${node.summary} ${node.category}`.toLowerCase().includes(term))
  }, [query])
  return (
    <section className="framework-tree" aria-labelledby="framework-index-heading">
      <div className="section-heading-row">
        <div><p className="page-kicker">Accessible hierarchy</p><h2 id="framework-index-heading">Browse evaluation components</h2></div>
        <label className="search-field"><span className="sr-only">Search evaluation components</span><input type="search" placeholder="Search components…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      </div>
      <div className="framework-tree-grid">
        {CATEGORY_ORDER.map((category) => {
          const categoryNodes = filtered.filter((node) => node.category === category)
          if (!categoryNodes.length) return null
          return <section key={category}><h3>{category}</h3><ul>{categoryNodes.map((node) => <li key={node.id}><a href={nodeHref(node)}><strong>{node.title}</strong><span>{node.summary}</span></a></li>)}</ul></section>
        })}
      </div>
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
  if (slug) {
    const node = ontologyNodes.find((item) => item.page === slug)
    if (node) return <TopicPage node={node} />
  }
  return (
    <PageContainer className="framework-page">
      <header className="page-hero compact"><p className="page-kicker">Evaluation Framework</p><h1>Evaluation protocols are built from components</h1><p>Navigate the design choices that transform observed and predicted responses into reported benchmark results.</p></header>
      <OntologyMap />
      <FrameworkTree />
    </PageContainer>
  )
}
