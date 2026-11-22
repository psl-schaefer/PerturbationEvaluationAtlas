import software from '../content/software.json'

export function SoftwarePage() {
  const categories = [...new Set(software.map((item) => item.category))]
  return (
    <div className="software-page page-width">
      <header className="page-hero compact"><p className="page-kicker">Software</p><h1>Selected evaluation software</h1><p>Reusable libraries and benchmark frameworks that support evaluation beyond a single paper-specific analysis.</p></header>
      {categories.map((category) => (
        <section className="software-category" key={category}>
          <div className="section-heading-row"><div><p className="page-kicker">Catalogue</p><h2>{category}</h2></div></div>
          <div className="software-grid">
            {software.filter((item) => item.category === category).map((item) => {
              const atlasPaperId = 'atlas_paper_id' in item ? item.atlas_paper_id : undefined
              const paperUrl = 'paper_url' in item ? item.paper_url : undefined
              const documentation = 'documentation' in item ? item.documentation : undefined
              const paperLink = atlasPaperId ? `#/papers/${encodeURIComponent(atlasPaperId)}` : paperUrl
              return (
                <article className="software-card" key={item.name}>
                  <div><h3>{item.name}</h3><span>{item.status}</span></div>
                  <p>{item.summary}</p>
                  <div className="source-links">
                    <a href={item.repository} target="_blank" rel="noreferrer">GitHub</a>
                    {documentation ? <a href={documentation} target="_blank" rel="noreferrer">Documentation</a> : null}
                    {paperLink ? <a href={paperLink} target={atlasPaperId ? undefined : '_blank'} rel={atlasPaperId ? undefined : 'noreferrer'}>{atlasPaperId ? 'Atlas paper' : 'Paper'}</a> : null}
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
