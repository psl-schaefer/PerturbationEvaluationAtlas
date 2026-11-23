// Small SVG charts for the evaluation-diversity page. Colours come from CSS variables, so they
// follow the site theme; layouts adapt to the container width.
import type { ReactNode } from 'react'
import { percent } from './format'
import { useElementWidth, useTooltip } from './hooks'

export function ChartFigure({ title, caption, children, data }: { title: string; caption?: ReactNode; children: ReactNode; data?: ReactNode }) {
  return (
    <figure className="analysis-figure">
      <figcaption className="analysis-figure-title">{title}</figcaption>
      {children}
      {caption ? <p className="analysis-figure-caption">{caption}</p> : null}
      {data ? (
        <details className="analysis-data">
          <summary>Show data</summary>
          <div className="analysis-table-scroll">{data}</div>
        </details>
      ) : null}
    </figure>
  )
}

// Dot rows ------------------------------------------------------------------------------------------

export interface DotPoint {
  series: string
  value: number
  color: string
  hollow?: boolean
  tooltip: ReactNode
}

export interface DotRow {
  key: string
  label: string
  sublabel?: string
  group?: string
  separated?: boolean
  bar?: number
  barColor?: string
  note?: string
  barTooltip?: ReactNode
  points?: DotPoint[]
}

const TICKS = [0, 0.25, 0.5, 0.75, 1]

interface RowLayout { row: DotRow; top: number; header: boolean; centre: number }

function layoutRows(rows: DotRow[], sizes: { rowHeight: number; plotOffset: number; groupHeight: number; gap: number }): { layout: RowLayout[]; bottom: number } {
  const layout: RowLayout[] = []
  let y = 6
  let previousGroup: string | undefined
  for (const row of rows) {
    const header = row.group !== undefined && row.group !== previousGroup
    if (header) y += sizes.groupHeight
    if (row.separated) y += sizes.gap
    layout.push({ row, top: y, header, centre: y + sizes.plotOffset })
    y += sizes.rowHeight
    previousGroup = row.group
  }
  return { layout, bottom: y }
}

/**
 * Horizontal rows on a 0–100% axis: an optional bar per row and coloured points per series.
 * On narrow screens the row labels move above their rows so the axis keeps the full width.
 */
export function DotRows({
  rows,
  ariaLabel,
  axisLabel,
  highlight = null,
  connect = false,
  seriesOrder = [],
  maxLabelWidth = 230,
  narrowBelow = 560,
}: {
  rows: DotRow[]
  ariaLabel: string
  axisLabel: string
  highlight?: string | null
  connect?: boolean
  seriesOrder?: string[]
  maxLabelWidth?: number
  /** Container width below which row labels move above their rows. */
  narrowBelow?: number
}) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const tooltip = useTooltip()
  const narrow = width < narrowBelow
  const hasNotes = rows.some((row) => row.note)
  const labelWidth = narrow ? 0 : Math.min(maxLabelWidth, width * 0.36)
  const noteWidth = hasNotes ? (narrow ? 80 : 100) : 14
  const left = labelWidth + 8
  const plotWidth = Math.max(80, width - left - noteWidth)
  const x = (value: number) => left + value * plotWidth
  const rowHeight = narrow ? 46 : rows.some((row) => row.sublabel) ? 40 : 30
  const plotOffset = narrow ? 30 : rowHeight / 2
  const groupHeight = 28
  const gap = 14

  const { layout, bottom } = layoutRows(rows, { rowHeight, plotOffset, groupHeight, gap })
  const axisTop = bottom + 4
  const height = axisTop + 40
  const offsets = new Map(seriesOrder.map((series, index) => [series, (index - (seriesOrder.length - 1) / 2) * (narrow ? 2.2 : 2.6)]))
  const pointY = (centre: number, series: string) => centre + (offsets.get(series) ?? 0)
  const dim = (series: string) => (highlight && series !== highlight ? 0.18 : 1)

  const tipAt = (cx: number, cy: number, content: ReactNode) => tooltip.show(Math.min(cx + 10, Math.max(0, width - 230)), cy + 12, content)

  return (
    <div className="analysis-chart" ref={ref}>
      {width > 0 ? (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} onPointerLeave={tooltip.hide}>
          <g className="analysis-grid">
            {TICKS.map((tick) => (
              <g key={tick}>
                <line x1={x(tick)} x2={x(tick)} y1={0} y2={axisTop} />
                <text x={x(tick)} y={axisTop + 15} textAnchor="middle">{percent(tick)}</text>
              </g>
            ))}
            <text className="analysis-axis-title" x={left + plotWidth / 2} y={axisTop + 34} textAnchor="middle">{axisLabel}</text>
          </g>
          {layout.map(({ row, top, header, centre }) => (
            <g key={row.key}>
              {header ? <text className="analysis-group-label" x={0} y={top - 9}>{row.group}</text> : null}
              {row.separated ? <line className="analysis-separator" x1={0} x2={width} y1={top - gap / 2} y2={top - gap / 2} /> : null}
              {narrow ? (
                <text className="analysis-row-label" x={0} y={top + 14}>
                  {row.label}{row.sublabel ? <tspan className="analysis-row-sublabel"> · {row.sublabel}</tspan> : null}
                </text>
              ) : (
                <text className="analysis-row-label" x={labelWidth} y={centre + (row.sublabel ? -3 : 4)} textAnchor="end">
                  {row.label}
                  {row.sublabel ? <tspan className="analysis-row-sublabel" x={labelWidth} dy={15}>{row.sublabel}</tspan> : null}
                </text>
              )}
              {row.bar !== undefined ? (
                <rect
                  className={row.barColor ? 'analysis-bar' : 'analysis-bar analysis-bar-neutral'}
                  x={x(0)}
                  y={centre - (narrow ? 7 : 8)}
                  width={Math.max(1, row.bar * plotWidth)}
                  height={narrow ? 14 : 16}
                  rx={2}
                  style={row.barColor ? { fill: row.barColor } : undefined}
                  onPointerEnter={row.barTooltip ? () => tipAt(x(row.bar ?? 0), centre, row.barTooltip) : undefined}
                  onClick={row.barTooltip ? () => tipAt(x(row.bar ?? 0), centre, row.barTooltip) : undefined}
                />
              ) : null}
              {row.note ? <text className="analysis-note" x={left + plotWidth + 14} y={centre + 4}>{row.note}</text> : null}
            </g>
          ))}
          {connect ? seriesOrder.flatMap((series) => {
            // A solid line follows one series down the rows; the segment into a row below the
            // separator is dotted, because that row repeats a value rather than adding a step.
            const stops = layout.flatMap(({ row, centre }) => {
              const point = row.points?.find((item) => item.series === series)
              return point ? [{ x: x(point.value), y: pointY(centre, series), color: point.color, separated: Boolean(row.separated) }] : []
            })
            return stops.slice(1).map((stop, index) => (
              <line
                key={`${series}-${index}`}
                className={stop.separated ? 'analysis-connector dotted' : 'analysis-connector'}
                x1={stops[index].x}
                y1={stops[index].y}
                x2={stop.x}
                y2={stop.y}
                style={{ stroke: stop.color, opacity: highlight && series !== highlight ? 0.12 : 0.7 }}
              />
            ))
          }) : null}
          {layout.flatMap(({ row, centre }) => (row.points ?? []).map((point) => {
            const cx = x(point.value)
            const cy = pointY(centre, point.series)
            return (
              <circle
                key={`${row.key}-${point.series}`}
                className="analysis-point"
                cx={cx}
                cy={cy}
                r={narrow ? 5 : 5.5}
                style={{ fill: point.hollow ? 'var(--surface)' : point.color, stroke: point.color, opacity: dim(point.series) }}
                onPointerEnter={() => tipAt(cx, cy, point.tooltip)}
                onClick={() => tipAt(cx, cy, point.tooltip)}
              />
            )
          }))}
        </svg>
      ) : null}
      {tooltip.element}
    </div>
  )
}

// Legend ---------------------------------------------------------------------------------------------

export interface LegendItem { key: string; label: string; color: string; hollow?: boolean }

export function SeriesLegend({ items, active, onChange, label }: { items: LegendItem[]; active: string | null; onChange: (key: string | null) => void; label: string }) {
  return (
    <div className="analysis-legend" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={active === item.key}
          className={active && active !== item.key ? 'muted' : ''}
          onClick={() => onChange(active === item.key ? null : item.key)}
        >
          <svg width="12" height="12" aria-hidden="true">
            <circle cx="6" cy="6" r="4.6" style={{ fill: item.hollow ? 'var(--surface)' : item.color, stroke: item.color }} strokeWidth="2" />
          </svg>
          {item.label}
        </button>
      ))}
    </div>
  )
}

// Heat table -------------------------------------------------------------------------------------------

export interface HeatCell { rate?: number; text: string; detail: string; title: string }

export function HeatTable({ columns, rows, caption }: { columns: { key: string; label: string; sublabel?: string; color: string }[]; rows: { key: string; label: string; cells: HeatCell[] }[]; caption: string }) {
  return (
    <div className="analysis-table-scroll">
      <table className="analysis-heat">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col"><span className="sr-only">Evaluation choice</span></th>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                <span className="analysis-heat-swatch" style={{ background: column.color }} aria-hidden="true" />
                {column.label}
                {column.sublabel ? <small>{column.sublabel}</small> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.label}</th>
              {row.cells.map((cell, index) => (
                <td
                  key={columns[index].key}
                  title={cell.title}
                  className={cell.rate === undefined ? 'empty' : cell.rate > 0.5 ? 'strong' : ''}
                  style={cell.rate === undefined ? undefined : { background: `color-mix(in srgb, var(--heat-high) ${Math.round(cell.rate * 100)}%, var(--heat-low))` }}
                >
                  <strong>{cell.text}</strong>
                  <span>{cell.detail}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
