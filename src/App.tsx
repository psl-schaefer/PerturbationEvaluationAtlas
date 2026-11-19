import { lazy, Suspense, useEffect, useState } from 'react'
import './App.css'
import { AboutPage } from './AboutPage'
import { ContributePage } from './ContributePage'
import { FrameworkPage } from './FrameworkPage'
import { GuidingCriteriaPage } from './GuidingCriteriaPage'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { SiteShell } from './SiteShell'
import { SoftwarePage } from './SoftwarePage'

const AtlasPage = lazy(() => import('./AtlasPage').then((module) => ({ default: module.AtlasPage })))
const PapersPage = lazy(() => import('./PapersPage').then((module) => ({ default: module.PapersPage })))
const PaperDetailPage = lazy(() => import('./PaperDetailPage').then((module) => ({ default: module.PaperDetailPage })))

function currentRoute() {
  const value = window.location.hash.replace(/^#/, '') || '/'
  return value.startsWith('/') ? value : `/${value}`
}

function useHashRoute() {
  const [route, setRoute] = useState(currentRoute)
  useEffect(() => {
    const update = () => {
      setRoute(currentRoute())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}

function routePage(route: string) {
  if (route === '/') return <HomePage />
  if (route === '/framework') return <FrameworkPage />
  if (route === '/criteria' || route === '/framework/protocol-assessment') return <GuidingCriteriaPage />
  if (route.startsWith('/framework/')) return <FrameworkPage slug={decodeURIComponent(route.slice('/framework/'.length))} />
  if (route === '/atlas') return <AtlasPage />
  if (route === '/papers') return <PapersPage />
  if (route.startsWith('/papers/')) return <PaperDetailPage paperId={decodeURIComponent(route.slice('/papers/'.length))} />
  if (route === '/software') return <SoftwarePage />
  if (route === '/contribute') return <ContributePage />
  if (route === '/about') return <AboutPage />
  return <NotFoundPage />
}

export default function App() {
  const route = useHashRoute()
  return (
    <SiteShell route={route}>
      <Suspense fallback={<div className="state-message"><p>Loading curated evidence…</p></div>}>
        {routePage(route)}
      </Suspense>
    </SiteShell>
  )
}
