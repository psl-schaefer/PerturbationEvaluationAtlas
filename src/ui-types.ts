import type { MatrixCell, Paper, WideProtocol } from './types'

export type Selection =
  | { type: 'paper'; paperId: string }
  | { type: 'cell'; cell: MatrixCell }
  | null

export type Hover =
  | { type: 'paper'; paper: Paper; x: number; y: number; visibleCount: number }
  | { type: 'cell'; cell: MatrixCell; protocol: WideProtocol; x: number; y: number }
  | {
    type: 'band'
    label: string
    value: string
    description: string
    columnCount: number
    x: number
    y: number
  }
  | null

