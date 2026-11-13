import type { CSSProperties, MouseEvent } from 'react'
import { cellKey, ROLE_LABELS } from './model'
import { colorFor } from './palette'
import type { MatrixCell, Paper, WideProtocol } from './types'
import type { Hover, Selection } from './ui-types'

const BAND_FIELDS: Array<{
  key: keyof WideProtocol
  label: string
  colorKey: string
}> = [
  { key: 'metricGroup', label: 'Metric group', colorKey: 'metricGroup' },
  { key: 'metric', label: 'Metric', colorKey: 'metricGroup' },
  { key: 'population', label: 'Representation', colorKey: 'population' },
  { key: 'referencePopulation', label: 'Reference population', colorKey: 'referencePopulation' },
  { key: 'featureSet', label: 'Feature set', colorKey: 'featureSet' },
  { key: 'size', label: 'Size (K)', colorKey: 'size' },
  { key: 'space', label: 'Space', colorKey: 'space' },
  { key: 'weighting', label: 'Weighting', colorKey: 'weighting' },
]

function runs(protocols: WideProtocol[], field: keyof WideProtocol) {
  const result: Array<{ value: string; length: number; metricGroup: string }> = []
  for (const protocol of protocols) {
    const value = String(protocol[field])
    const previous = result.at(-1)
    if (previous?.value === value) previous.length += 1
    else result.push({ value, length: 1, metricGroup: protocol.metricGroup })
  }
  return result
}

function firstAuthor(paper: Paper) {
  return paper.authors[0]?.split(' ').at(-1) || paper.paper
}

function paperLabel(paper: Paper) {
  return `${firstAuthor(paper)} et al. (${paper.year ?? 'n.d.'})`
}

function point(event: MouseEvent) {
  return {
    x: Math.min(event.clientX + 14, window.innerWidth - 370),
    y: Math.min(event.clientY + 14, window.innerHeight - 240),
  }
}

export function Matrix({
  papers,
  protocols,
  cells,
  visibleCountByPaper,
  onHover,
  onSelect,
}: {
  papers: Paper[]
  protocols: WideProtocol[]
  cells: Map<string, MatrixCell>
  visibleCountByPaper: Map<string, number>
  onHover: (value: Hover) => void
  onSelect: (value: Selection) => void
}) {
  if (!papers.length || !protocols.length) {
    return (
      <div className="empty-state">
        <h3>No classified protocols match this view</h3>
        <p>Try another role, reporting tier, year range, or protocol filter.</p>
      </div>
    )
  }

  return (
    <table className="matrix-table" style={{ width: 330 + protocols.length * 20 } as CSSProperties}>
      <colgroup>
        <col style={{ width: 330 }} />
        {protocols.map((protocol) => <col key={protocol.id} style={{ width: 20 }} />)}
      </colgroup>
      <thead>
        {BAND_FIELDS.map((band, bandIndex) => (
          <tr key={band.key}>
            <th className="band-name" style={{ top: bandIndex * 23 }}>{band.label}</th>
            {runs(protocols, band.key).map((run, index) => {
              const backgroundColor = band.key === 'metric'
                ? colorFor('metricGroup', run.metricGroup)
                : colorFor(band.colorKey, run.value)
              const minimum = Math.max(3, Math.ceil(run.value.length / 3))
              return (
                <th
                  key={`${run.value}-${index}`}
                  colSpan={run.length}
                  className={`band-cell ${band.key === 'metricGroup' ? 'major-band' : ''}`}
                  style={{ top: bandIndex * 23, backgroundColor }}
                  title={run.value}
                >
                  {run.length >= minimum ? run.value : ''}
                </th>
              )
            })}
          </tr>
        ))}
      </thead>
      <tbody>
        {papers.map((paper, paperIndex) => {
          const roleChanged = paperIndex === 0 || papers[paperIndex - 1].publication_role !== paper.publication_role
          return (
            <tr key={paper.paper} className={roleChanged ? 'role-start' : ''}>
              <th className="paper-cell">
                {roleChanged ? <span className="role-kicker">{ROLE_LABELS[paper.publication_role]}</span> : null}
                <button
                  type="button"
                  onMouseMove={(event) => onHover({
                    type: 'paper', paper, ...point(event),
                    visibleCount: visibleCountByPaper.get(paper.paper) ?? 0,
                  })}
                  onMouseLeave={() => onHover(null)}
                  onClick={() => onSelect({ type: 'paper', paperId: paper.paper })}
                >
                  {paperLabel(paper)}
                  <small>{paper.title}</small>
                </button>
              </th>
              {protocols.map((protocol) => {
                const cell = cells.get(cellKey(paper.paper, protocol.id))
                return (
                  <td key={protocol.id} className={cell ? 'filled' : ''}>
                    {cell ? (
                      <button
                        type="button"
                        aria-label={`${paper.title}: ${protocol.id}`}
                        onMouseMove={(event) => onHover({ type: 'cell', cell, protocol, ...point(event) })}
                        onMouseLeave={() => onHover(null)}
                        onClick={() => onSelect({ type: 'cell', cell })}
                      />
                    ) : null}
                  </td>
                )}
              )}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

