// Fenced ```chart blocks in Markdown pages name a chart that the page component renders in place.

export interface HastNode { tagName?: string; properties?: { className?: unknown }; children?: HastNode[]; value?: string }

/** The id of a fenced ```chart block, or null for any other preformatted block. */
export function chartBlockId(node: HastNode | undefined): string | null {
  const code = node?.children?.find((child) => child.tagName === 'code')
  const classes = code?.properties?.className
  if (!Array.isArray(classes) || !classes.includes('language-chart')) return null
  return (code?.children ?? []).map((child) => child.value ?? '').join('').trim()
}
