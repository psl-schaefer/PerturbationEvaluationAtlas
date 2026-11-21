import type { CSSProperties, MouseEvent } from 'react'
import {
  bandValueDescription, bandValueExpandedLabel, bandValueLabel, cellKey, MATRIX_BAND_ORDER,
  matrixPaperLabel, wideProtocolDisplayTitle,
} from './model'
import { colorFor } from './palette'
import type { MatrixCell, Paper, WideProtocol } from './types'
import type { Hover, Selection } from './ui-types'

type MatrixBandKey = (typeof MATRIX_BAND_ORDER)[number]

const BAND_CONFIG: Record<MatrixBandKey, {
  label: string
  colorKey: string
  description: string
}> = {
  population: {
    label: 'Representation', colorKey: 'population',
    description: 'Population-level object presented to the metric.',
  },
  space: {
    label: 'Feature space', colorKey: 'space',
    description: 'Coordinate or embedding space in which comparison occurs.',
  },
  referencePopulation: {
    label: 'Reference population', colorKey: 'referencePopulation',
    description: 'Population or background used to define the evaluated response.',
  },
  featureSet: {
    label: 'Feature set', colorKey: 'featureSet',
    description: 'Gene or feature subset on which the metric is evaluated.',
  },
  size: {
    label: 'Feature number', colorKey: 'size',
    description: 'Readable range for the selected feature count.',
  },
  targetPolicy: {
    label: 'Target-gene policy', colorKey: 'targetPolicy',
    description: 'How perturbation targets enter the final comparison-feature panel.',
  },
  weighting: {
    label: 'Feature weighting', colorKey: 'weighting',
    description: 'Whether features contribute uniformly or receive unequal weights.',
  },
  metricFamily: {
    label: 'Evaluated object', colorKey: 'metricGroup',
    description: 'Biological or statistical object compared by the metric.',
  },
  metric: {
    label: 'Metric', colorKey: 'metricGroup',
    description: 'Readable metric identity used for the matrix column.',
  },
  deObject: {
    label: 'DE object', colorKey: 'deObject',
    description: 'Differential-expression result evaluated by a DE protocol; not applicable otherwise.',
  },
}

const BAND_FIELDS = MATRIX_BAND_ORDER.map((key) => ({ key, ...BAND_CONFIG[key] }))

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
  emptyTitle = 'No classified protocols match this view',
  emptyMessage = 'Try another role, reporting tier, year range, or protocol filter.',
}: {
  papers: Paper[]
  protocols: WideProtocol[]
  cells: Map<string, MatrixCell>
  visibleCountByPaper: Map<string, number>
  onHover: (value: Hover) => void
  onSelect: (value: Selection) => void
  emptyTitle?: string
  emptyMessage?: string
}) {
  if (!papers.length || !protocols.length) {
    return (
      <div className="empty-state">
        <h3>{emptyTitle}</h3>
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <table className="matrix-table" style={{ width: 180 + protocols.length * 20 } as CSSProperties}>
      <colgroup>
        <col style={{ width: 180 }} />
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
              const expandedValue = bandValueExpandedLabel(band.key, run.value)
              const minimum = Math.max(3, Math.ceil(displayValue.length / 3))
              return (
                <th
                  key={`${run.value}-${index}`}
                  colSpan={run.length}
                  className={`band-cell ${band.key === 'metricFamily' ? 'major-band' : ''}`}
                  style={{ top: bandIndex * 23, backgroundColor }}
                  title={expandedValue}
                  onMouseMove={(event) => onHover({
                    type: 'band', label: band.label, value: expandedValue,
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
                  {matrixPaperLabel(paper)}
                </button>
              </th>
              {protocols.map((protocol) => {
                const cell = cells.get(cellKey(paper.paper, protocol.id))
                return (
                  <td key={protocol.id} className={cell ? 'filled' : ''}>
                    {cell ? (
                      <button
                        type="button"
                        aria-label={`${paper.title}: ${wideProtocolDisplayTitle(protocol)}`}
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

