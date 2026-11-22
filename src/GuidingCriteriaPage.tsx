import { MarkdownContent } from './content'
import { pageMarkdown } from './contentData'

const WIP_MESSAGE = 'Discussion draft. These proposed criteria are not community-endorsed evaluation guidelines. They summarize the current manuscript framework and will evolve through community discussion and empirical evidence.'

export function GuidingCriteriaPage() {
  const markdown = pageMarkdown('guiding-criteria') ?? ''
  const headingMatch = markdown.match(/^# (.+)\n+/)
  const title = headingMatch?.[1]?.trim() ?? 'Guiding criteria for evaluation protocols'
  const withoutHeading = headingMatch ? markdown.slice(headingMatch[0].length) : markdown
  const sectionStart = withoutHeading.search(/^## /m)
  const lead = (sectionStart === -1 ? withoutHeading : withoutHeading.slice(0, sectionStart)).trim()
  const body = sectionStart === -1 ? '' : withoutHeading.slice(sectionStart).trim()

  return (
    <div className="guiding-criteria-page page-width">
      <header className="page-hero compact">
        <p className="page-kicker">Guiding Criteria</p>
        <h1>{title}</h1>
        {lead ? <MarkdownContent markdown={lead} showReferences={false} /> : null}
      </header>
      <aside className="wip-banner" role="note" aria-label="Work in progress">
        <strong>Work in progress</strong>
        <span>{WIP_MESSAGE}</span>
      </aside>
      {body ? (
        <article className="editorial-page guiding-criteria-body">
          <MarkdownContent markdown={body} referenceMarkdown={markdown} />
        </article>
      ) : null}
    </div>
  )
}
