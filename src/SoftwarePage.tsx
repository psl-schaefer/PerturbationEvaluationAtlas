import software from '../content/software.json'

export function SoftwarePage() {
  const categories = [...new Set(software.map((item) => item.category))]
  return (
    <div className="software-page page-width">
      <header className="page-hero compact"><p className="page-kicker">Software</p><h1>A curated evaluation ecosystem</h1><p>Reusable libraries and benchmark frameworks that support evaluation beyond a single paper-specific analysis.</p></header>
      <p className="scope-note"><strong>Inclusion is deliberate.</strong> A model repository is not listed merely because it contains evaluation code. Entries provide reusable evaluation functionality or an extensible benchmark interface.</p>
      {categories.map((category) => (
        <section className="software-category" key={category}>
          <div className="section-heading-row"><div><p className="page-kicker">Catalogue</p><h2>{category}</h2></div></div>
          <div className="software-grid">
            {software.filter((item) => item.category === category).map((item) => {
              const atlasPaperId = 'atlas_paper_id' in item ? item.atlas_paper_id : undefined
              const paperLink = atlasPaperId ? `#/papers/${encodeURIComponent(atlasPaperId)}` : item.paper_url
              return (
                <article className="software-card" key={item.name}>
                  <div><h3>{item.name}</h3><span>{item.status}</span></div>
                  <p>{item.summary}</p>
                  <div className="source-links">
                    <a href={item.repository} target="_blank" rel="noreferrer">GitHub</a>
                    {'documentation' in item && item.documentation ? <a href={item.documentation} target="_blank" rel="noreferrer">Documentation</a> : null}
                    <a href={paperLink} target={atlasPaperId ? undefined : '_blank'} rel={atlasPaperId ? undefined : 'noreferrer'}>{atlasPaperId ? 'Atlas paper' : 'Paper'}</a>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
