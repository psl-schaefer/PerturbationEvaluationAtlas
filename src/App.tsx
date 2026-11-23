import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import './App.css'
import { AboutPage } from './AboutPage'
import { ContributePage } from './ContributePage'
import { ontologyNodes } from './contentData'
import { FrameworkPage } from './FrameworkPage'
import { GuidingCriteriaPage } from './GuidingCriteriaPage'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { SiteShell } from './SiteShell'
import { SoftwarePage } from './SoftwarePage'

const SITE_TITLE = 'Perturbation Evaluation Atlas'
const EVALUATION_DIVERSITY_ROUTE = '/analysis/evaluation-diversity'
const ONTOLOGY_BY_PAGE = new Map(ontologyNodes.map((node) => [node.page, node]))

const AtlasPage = lazy(() => import('./AtlasPage').then((module) => ({ default: module.AtlasPage })))
const PapersPage = lazy(() => import('./PapersPage').then((module) => ({ default: module.PapersPage })))
const EvaluationDiversityPage = lazy(() => import('./analysis/EvaluationDiversityPage').then((module) => ({ default: module.EvaluationDiversityPage })))
const PaperDetailPage = lazy(() => import('./PaperDetailPage').then((module) => ({ default: module.PaperDetailPage })))

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function parseHash(): { route: string; section: string } {
  const raw = window.location.hash.replace(/^#/, '')
  if (!raw || raw === 'main-content') return { route: '/', section: '' }
  const hashIndex = raw.indexOf('#')
  const pathPart = (hashIndex === -1 ? raw : raw.slice(0, hashIndex)).split('?')[0]
  const section = hashIndex === -1 ? '' : safeDecode(raw.slice(hashIndex + 1))
  const withSlash = pathPart.startsWith('/') ? pathPart : `/${pathPart}`
  const route = withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : '/'
  return { route, section }
}

function useHashRoute() {
  const [location, setLocation] = useState(parseHash)
  useEffect(() => {
    const update = () => {
      if (window.location.hash === '#main-content') {
        document.getElementById('main-content')?.focus()
        return
      }
      setLocation(parseHash())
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
  return location.route
}

function routeTitle(route: string): string {
  if (route === '/') return SITE_TITLE
  if (route === '/atlas') return `Evaluation Atlas · ${SITE_TITLE}`
  if (route === '/framework') return `Evaluation Framework · ${SITE_TITLE}`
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

function routePage(route: string) {
  if (route === '/') return <HomePage />
  if (route === '/framework') return <FrameworkPage />
  if (route === '/criteria' || route === '/framework/protocol-assessment') return <GuidingCriteriaPage />
  if (route.startsWith('/framework/')) return <FrameworkPage slug={safeDecode(route.slice('/framework/'.length))} />
  if (route === '/atlas') return <AtlasPage />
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

  render() {
    if (this.state.error) {
      return (
        <div className="state-message">
          <h1>Something went wrong</h1>
          <p>{this.state.error.message || 'An unexpected error occurred while rendering this page.'}</p>
          <p><a href="#/">Return home</a></p>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const route = useHashRoute()
  useEffect(() => {
    document.title = routeTitle(route)
  }, [route])
  return (
    <SiteShell route={route}>
      <RouteErrorBoundary key={route}>
        <Suspense fallback={<div className="state-message"><p>Loading curated evidence…</p></div>}>
          {routePage(route)}
        </Suspense>
      </RouteErrorBoundary>
    </SiteShell>
  )
}
