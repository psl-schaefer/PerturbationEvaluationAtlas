import { Component, useEffect, useState, type ReactNode } from 'react'
import './App.css'
import { AboutPage } from './AboutPage'
import { EvaluationDiversityPage } from './analysis/EvaluationDiversityPage'
import { AtlasPage } from './AtlasPage'
import { isChunkLoadError, reloadOnceForStaleChunk } from './chunkRecovery'
import { ContributePage } from './ContributePage'
import { ontologyNodes } from './contentData'
import { FrameworkPage } from './FrameworkPage'
import { GuidingCriteriaPage } from './GuidingCriteriaPage'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { OntologyExplorerPage } from './OntologyExplorerPage'
import { PaperDetailPage } from './PaperDetailPage'
import { PapersPage } from './PapersPage'
import { SiteShell } from './SiteShell'
import { SoftwarePage } from './SoftwarePage'

const SITE_TITLE = 'Perturbation Evaluation Atlas'
const EVALUATION_DIVERSITY_ROUTE = '/analysis/evaluation-diversity'
const ONTOLOGY_BY_PAGE = new Map(ontologyNodes.map((node) => [node.page, node]))

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function parseHash(): { route: string; query: string; section: string } {
  const raw = window.location.hash.replace(/^#/, '')
  if (!raw || raw === 'main-content') return { route: '/', query: '', section: '' }
  const hashIndex = raw.indexOf('#')
  const beforeSection = hashIndex === -1 ? raw : raw.slice(0, hashIndex)
  const queryIndex = beforeSection.indexOf('?')
  const pathPart = queryIndex === -1 ? beforeSection : beforeSection.slice(0, queryIndex)
  const query = queryIndex === -1 ? '' : beforeSection.slice(queryIndex + 1)
  const section = hashIndex === -1 ? '' : safeDecode(raw.slice(hashIndex + 1))
  const withSlash = pathPart.startsWith('/') ? pathPart : `/${pathPart}`
  const route = withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : '/'
  return { route, query, section }
}

function useHashRoute() {
  const [location, setLocation] = useState(() => ({ ...parseHash(), navId: 0 }))
  useEffect(() => {
    const update = () => {
      if (window.location.hash === '#main-content') {
        document.getElementById('main-content')?.focus()
        return
      }
      setLocation((prev) => ({ ...parseHash(), navId: prev.navId + 1 }))
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    if (location.section) {
      window.requestAnimationFrame(() => {
        const target = document.getElementById(location.section)
        if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' })
        else window.scrollTo({ top: 0, behavior: 'auto' })
      })
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [location])
  return location
}

function routeTitle(route: string): string {
  if (route === '/') return SITE_TITLE
  if (route === '/atlas') return `Evaluation Atlas · ${SITE_TITLE}`
  if (route === '/framework') return `Evaluation Framework · ${SITE_TITLE}`
  if (route === '/framework/ontology') return `Technical Ontology · Evaluation Framework · ${SITE_TITLE}`
  if (route === '/criteria' || route === '/framework/protocol-assessment') {
    return `Guiding Criteria · ${SITE_TITLE}`
  }
  if (route.startsWith('/framework/')) {
    const slug = safeDecode(route.slice('/framework/'.length))
    const node = ONTOLOGY_BY_PAGE.get(slug)
    return node ? `${node.title} · Evaluation Framework · ${SITE_TITLE}` : `Page not found · ${SITE_TITLE}`
  }
  if (route === EVALUATION_DIVERSITY_ROUTE) return `Evaluation Diversity · ${SITE_TITLE}`
  if (route === '/papers') return `Sources · ${SITE_TITLE}`
  if (route.startsWith('/papers/')) {
    const paperId = safeDecode(route.slice('/papers/'.length))
    return `${paperId} · Sources · ${SITE_TITLE}`
  }
  if (route === '/software') return `Software · ${SITE_TITLE}`
  if (route === '/contribute') return `Contribute · ${SITE_TITLE}`
  if (route === '/about') return `About · ${SITE_TITLE}`
  return `Page not found · ${SITE_TITLE}`
}

function routePage(location: { route: string; query: string; section: string }) {
  const { route, query, section } = location
  if (route === '/') return <HomePage />
  if (route === '/framework') return <FrameworkPage />
  if (route === '/framework/ontology') return <OntologyExplorerPage initialSection={section} />
  if (route === '/criteria' || route === '/framework/protocol-assessment') return <GuidingCriteriaPage />
  if (route.startsWith('/framework/')) return <FrameworkPage slug={safeDecode(route.slice('/framework/'.length))} />
  if (route === '/atlas') return <AtlasPage query={query} />
  if (route === EVALUATION_DIVERSITY_ROUTE) return <EvaluationDiversityPage />
  if (route === '/papers') return <PapersPage />
  if (route.startsWith('/papers/')) return <PaperDetailPage paperId={safeDecode(route.slice('/papers/'.length))} />
  if (route === '/software') return <SoftwarePage />
  if (route === '/contribute') return <ContributePage />
  if (route === '/about') return <AboutPage />
  return <NotFoundPage />
}

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    if (isChunkLoadError(error)) {
      reloadOnceForStaleChunk()
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="state-message">
          <h1>Something went wrong</h1>
          <p>{this.state.error.message || 'An unexpected error occurred while rendering this page.'}</p>
          <p className="state-message-actions">
            <button type="button" className="button-primary" onClick={() => window.location.reload()}>
              Reload page
            </button>
            <a href="#/">Return home</a>
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const location = useHashRoute()
  useEffect(() => {
    document.title = routeTitle(location.route)
  }, [location.route])
  return (
    <SiteShell route={location.route}>
      <RouteErrorBoundary key={`${location.route}?${location.query}#${location.navId}`}>
        {routePage(location)}
      </RouteErrorBoundary>
    </SiteShell>
  )
}
