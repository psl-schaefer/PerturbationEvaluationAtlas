import { MarkdownContent, PageContainer } from './content'
import { pageMarkdown } from './contentData'
import { InteractiveGraphicalAbstract } from './InteractiveGraphicalAbstract'
import { useAtlasManifest } from './useAtlasData'

export function HomePage() {
  const { manifest } = useAtlasManifest()
  const markdown = pageMarkdown('home') ?? '# Perturbation Evaluation Atlas'
  const sectionStart = markdown.search(/^## /m)
  const introduction = sectionStart === -1 ? markdown : markdown.slice(0, sectionStart)
  const body = sectionStart === -1 ? '' : markdown.slice(sectionStart)
  const image = introduction.match(/!\[[^\]]*\]\([^)]+\)/)?.[0] ?? ''
  const heroCopy = introduction.replace(image, '').trim()
  return (
    <>
      <section className="home-hero page-width" aria-label="Introduction">
        <div className="home-hero-copy">
          <MarkdownContent markdown={heroCopy} showReferences={false} />
        </div>
        {image ? <div className="home-hero-visual"><InteractiveGraphicalAbstract /></div> : null}
      </section>
      {body ? <PageContainer className="home-body"><MarkdownContent markdown={body} showReferences={false} /></PageContainer> : null}
      <section className="home-snapshot" aria-label="Atlas snapshot">
        <div className="page-width">
          <div><strong>{manifest?.counts.model_papers ?? '—'}</strong><span>model papers</span></div>
          <div><strong>{manifest?.counts.model_releases ?? '—'}</strong><span>model releases</span></div>
          <div><strong>{manifest?.counts.benchmark_papers ?? '—'}</strong><span>benchmark papers</span></div>
          <div><strong>{manifest?.counts.competitions ?? '—'}</strong><span>community challenges</span></div>
          <div><strong>{manifest?.counts.protocols.toLocaleString() ?? '—'}</strong><span>atomic protocols</span></div>
        </div>
      </section>
      <section className="home-about page-width" aria-labelledby="home-about-heading">
        <div>
          <p className="page-kicker">Use and improve the Atlas</p>
          <h2 id="home-about-heading">A shared resource for the community</h2>
        </div>
        <div className="home-about-links">
          <a href="#/about"><strong>Cite the work</strong><span>Copy the preprint citation or BibTeX.</span></a>
          <a href="#/about"><strong>Meet the contributors</strong><span>See the authors, affiliations, roles, and ORCIDs.</span></a>
          <a href="#/contribute"><strong>Contribute</strong><span>Suggest a resource, correction, or evaluation question.</span></a>
        </div>
      </section>
    </>
  )
}
