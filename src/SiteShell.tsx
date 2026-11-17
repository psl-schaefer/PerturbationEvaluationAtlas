import { useState, type ReactNode } from 'react'
import site from '../content/site.json'

const NAVIGATION = [
  { href: '#/', label: 'Home', match: '/' },
  { href: '#/framework', label: 'Evaluation Framework', match: '/framework' },
  { href: '#/atlas', label: 'Evaluation Atlas', match: '/atlas' },
  { href: '#/papers', label: 'Papers', match: '/papers' },
  { href: '#/software', label: 'Software', match: '/software' },
  { href: '#/about', label: 'About', match: '/about' },
]

export function SiteShell({ route, children }: { route: string; children: ReactNode }) {
  const [openRoute, setOpenRoute] = useState<string | null>(null)
  const open = openRoute === route
  const active = (match: string) => match === '/' ? route === '/' : route.startsWith(match)
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="global-header">
        <a className="brand" href="#/" aria-label={`${site.title} home`}>
          <span className="brand-mark" aria-hidden="true">PE</span>
          <span><strong>Perturbation Evaluation</strong><small>Atlas</small></span>
        </a>
        <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpenRoute(open ? null : route)}>
          <span aria-hidden="true">{open ? '×' : '☰'}</span><span className="sr-only">Menu</span>
        </button>
        <nav id="site-navigation" className={open ? 'global-nav open' : 'global-nav'} aria-label="Primary navigation">
          {NAVIGATION.map((item) => <a key={item.href} className={active(item.match) ? 'active' : ''} href={item.href} onClick={() => setOpenRoute(null)}>{item.label}</a>)}
        </nav>
      </header>
      <main id="main-content">{children}</main>
      <footer className="global-footer">
        <div className="page-width">
          <p><strong>Perturbation Evaluation Atlas</strong><br />A shared vocabulary for evaluating virtual-cell models.</p>
          <div>
            <a href={site.preprint} target="_blank" rel="noreferrer">Preprint</a>
            <a href="https://github.com/Virtual-Cell-Research-Community/scPertEval" target="_blank" rel="noreferrer">scPertEval</a>
            <a href={site.repository} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
