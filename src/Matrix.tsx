import type { CSSProperties, MouseEvent } from 'react'
import { bandValueDescription, bandValueLabel, cellKey } from './model'
import { colorFor } from './palette'
import type { MatrixCell, Paper, WideProtocol } from './types'
import type { Hover, Selection } from './ui-types'

const BAND_FIELDS: Array<{
  key: keyof WideProtocol
  label: string
  colorKey: string
  description: string
}> = [
  {
    key: 'metricFamily', label: 'Evaluated object', colorKey: 'metricGroup',
    description: 'Biological or statistical object compared by the metric.',
  },
  {
    key: 'metric', label: 'Metric', colorKey: 'metricGroup',
    description: 'Readable metric identity used for the matrix column.',
  },
  {
    key: 'deObject', label: 'DE object', colorKey: 'deObject',
    description: 'Differential-expression result evaluated by a DE protocol; not applicable otherwise.',
  },
  {
    key: 'crossPerturbation', label: 'Cross-perturbation', colorKey: 'crossPerturbation',
    description: 'Whether the construction is per condition or jointly relates multiple perturbations.',
  },
  {
    key: 'population', label: 'Representation', colorKey: 'population',
    description: 'Population-level object presented to the metric.',
  },
  {
    key: 'referencePopulation', label: 'Reference population', colorKey: 'referencePopulation',
    description: 'Population or background used to define the evaluated response.',
  },
  {
    key: 'featureSet', label: 'Feature set', colorKey: 'featureSet',
    description: 'Gene or feature subset on which the metric is evaluated.',
  },
  {
    key: 'size', label: 'Size (K)', colorKey: 'size',
    description: 'Readable range for the selected feature count.',
  },
  {
    key: 'space', label: 'Space', colorKey: 'space',
    description: 'Coordinate or embedding space in which comparison occurs.',
  },
  {
    key: 'weighting', label: 'Weighting', colorKey: 'weighting',
    description: 'Whether features contribute uniformly or receive unequal weights.',
  },
]

function runs(protocols: WideProtocol[], field: keyof WideProtocol) {
  const result: Array<{ value: string; length: number; metricFamily: string }> = []
  for (const protocol of protocols) {
    const value = String(protocol[field])
    const previous = result.at(-1)
    if (previous?.value === value) previous.length += 1
    else result.push({ value, length: 1, metricFamily: protocol.metricFamily })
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
                ? colorFor('metricGroup', run.metricFamily)
                : colorFor(band.colorKey, run.value)
              const displayValue = bandValueLabel(band.key, run.value)
              const minimum = Math.max(3, Math.ceil(displayValue.length / 3))
              return (
                <th
                  key={`${run.value}-${index}`}
                  colSpan={run.length}
                  className={`band-cell ${band.key === 'metricFamily' ? 'major-band' : ''}`}
                  style={{ top: bandIndex * 23, backgroundColor }}
                  title={displayValue}
                  onMouseMove={(event) => onHover({
                    type: 'band', label: band.label, value: displayValue,
                    description: bandValueDescription(band.key, run.value) || band.description,
                    columnCount: run.length, ...point(event),
                  })}
                  onMouseLeave={() => onHover(null)}
                >
                  {run.length >= minimum ? displayValue : ''}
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

