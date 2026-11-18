import { MarkdownContent, PageContainer } from './content'
import { pageMarkdown } from './contentData'

const WIP_MESSAGE = 'Discussion draft. These proposed criteria are not community-endorsed evaluation guidelines. They summarize the current manuscript framework and will evolve through community discussion and empirical evidence.'

export function GuidingCriteriaPage() {
  const markdown = pageMarkdown('guiding-criteria')

  return (
    <PageContainer className="guiding-criteria-page">
      <aside className="wip-banner" role="note" aria-label="Work in progress">
        <strong>Work in progress</strong>
        <span>{WIP_MESSAGE}</span>
      </aside>
      {markdown ? <MarkdownContent markdown={markdown} /> : null}
    </PageContainer>
  )
}
