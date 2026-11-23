import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import 'katex/dist/katex.min.css'
import { citationKeys, referencesByKey, type Reference } from './contentData'
import { chartBlockId, type HastNode } from './markdownCharts'

function linkedCitations(markdown: string): { markdown: string; references: Reference[] } {
  const used = citationKeys(markdown)
  const rendered = markdown.replace(/\[((?:@[A-Za-z0-9_:.-]+)(?:;\s*@[A-Za-z0-9_:.-]+)*)\]/g, (match) => {
    const keys = [...match.matchAll(/@([A-Za-z0-9_:.-]+)/g)].map((item) => item[1])
    const values = keys.map((key) => referencesByKey.get(key)).filter(Boolean) as Reference[]
    if (values.length !== keys.length) return match
    return values.map((reference) => `[${reference.short}](${reference.url})`).join('; ')
  })
  return {
    markdown: rendered,
    references: used.map((key) => referencesByKey.get(key)).filter(Boolean) as Reference[],
  }
}

function ContentLink({ href = '', children, ...props }: ComponentPropsWithoutRef<'a'>) {
  const external = /^(?:https?:|mailto:)/.test(href)
  return <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} {...props}>{children}</a>
}

type ChartRenderer = (id: string) => ReactNode

function ContentImage({ src = '', alt = '', ...props }: ComponentPropsWithoutRef<'img'>) {
  const resolved = src.startsWith('/assets/') ? `${import.meta.env.BASE_URL}${src.slice(1)}` : src
  return <img src={resolved} alt={alt} {...props} />
}

export function MarkdownContent({ markdown, showReferences = true, referenceMarkdown, chart }: { markdown: string; showReferences?: boolean; referenceMarkdown?: string; chart?: ChartRenderer }) {
  const prepared = linkedCitations(markdown)
  const references = referenceMarkdown ? linkedCitations(referenceMarkdown).references : prepared.references
  return (
    <>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          a: ContentLink,
          img: ContentImage,
          pre: ({ node, children, ...props }) => {
            const id = chart ? chartBlockId(node as HastNode) : null
            return id && chart ? <>{chart(id)}</> : <pre {...props}>{children}</pre>
          },
        }}
      >
        {prepared.markdown}
      </ReactMarkdown>
      {showReferences && references.length ? (
        <section className="page-references" aria-labelledby="page-references-heading">
          <h2 id="page-references-heading">References</h2>
          <ol>
            {references.map((reference) => (
              <li key={reference.citekey} id={`reference-${reference.citekey}`}>
                {reference.authors} ({reference.year}). <a href={reference.url} target="_blank" rel="noreferrer"><em>{reference.title}</em></a>. {reference.venue}.
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </>
  )
}

export function PageContainer({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <article className={`editorial-page page-width ${className}`.trim()}>{children}</article>
}
