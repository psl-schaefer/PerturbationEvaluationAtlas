import { useEffect, useState, type ReactNode } from 'react'
import site from '../content/site.json'

const NAVIGATION = [
  { href: '#/', label: 'Home', match: '/' },
  { href: '#/framework', label: 'Evaluation Framework', match: '/framework' },
  { href: '#/atlas', label: 'Evaluation Atlas', match: '/atlas' },
  { href: '#/papers', label: 'Papers', match: '/papers' },
  { href: '#/software', label: 'Software', match: '/software' },
  { href: '#/about', label: 'About', match: '/about' },
]

type Theme = 'light' | 'dark'

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function SiteShell({ route, children }: { route: string; children: ReactNode }) {
  const [openRoute, setOpenRoute] = useState<string | null>(null)
  const [theme, setTheme] = useState<Theme>(currentTheme)
  const open = openRoute === route
  const active = (match: string) => match === '/' ? route === '/' : route.startsWith(match)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('atlas-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101a22' : '#ffffff')
  }, [theme])
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="global-header">
        <a className="brand" href="#/" aria-label={`${site.title} home`}>
          <span className="brand-mark" aria-hidden="true">PE</span>
          <span><strong>Perturbation Evaluation</strong><small>Atlas</small></span>
        </a>
        <div className="header-actions">
          <nav id="site-navigation" className={open ? 'global-nav open' : 'global-nav'} aria-label="Primary navigation">
            {NAVIGATION.map((item) => <a key={item.href} className={active(item.match) ? 'active' : ''} href={item.href} onClick={() => setOpenRoute(null)}>{item.label}</a>)}
          </nav>
          <button className="theme-toggle" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
          </button>
          <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpenRoute(open ? null : route)}>
            <span aria-hidden="true">{open ? '×' : '☰'}</span><span className="sr-only">Menu</span>
          </button>
        </div>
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
