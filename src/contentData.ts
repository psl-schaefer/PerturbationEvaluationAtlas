import ontologySource from '../content/ontology.json'
import referenceSource from '../content/references.json'

export interface OntologyNodeSection {
  label: string
  anchor: string
  summary: string
}

export interface OntologyNode {
  id: string
  title: string
  category: string
  parent?: string
  summary: string
  page: string
  draft?: boolean
  sections?: OntologyNodeSection[]
}

export interface Reference {
  citekey: string
  short: string
  title: string
  authors: string
  year: number
  venue: string
  doi: string
  url: string
}

const pageModules = import.meta.glob('../content/pages/*.md', {
  query: '?raw', import: 'default', eager: true,
}) as Record<string, string>

export const ontologyNodes = ontologySource.nodes as OntologyNode[]
export const references = referenceSource as Reference[]
export const referencesByKey = new Map(references.map((reference) => [reference.citekey, reference]))

export function pageMarkdown(slug: string): string | undefined {
  return Object.entries(pageModules).find(([path]) => path.endsWith(`/${slug}.md`))?.[1]
}

export function citationKeys(markdown: string): string[] {
  const keys = new Set<string>()
  for (const group of markdown.matchAll(/\[((?:@[A-Za-z0-9_:.-]+)(?:;\s*@[A-Za-z0-9_:.-]+)*)\]/g)) {
    for (const match of group[1].matchAll(/@([A-Za-z0-9_:.-]+)/g)) keys.add(match[1])
  }
  return [...keys]
}
