// Pure logic of the protocol-pair explorer: choosing protocols by their evaluation choices,
// finding matched one-choice neighbours, and comparing two rankings the way the analysis did.
import type { Aggregation, ExplorerTask, ProtocolRanking } from './types'

export interface Side { protocol: number; aggregation: Aggregation }

export type ComparisonKind =
  | 'same' // the identical protocol and aggregation
  | 'aggregation' // one protocol, mean versus median
  | 'matched' // two protocols that differ in exactly one evaluation choice
  | 'other' // two protocols that differ in several choices
  | 'unanalysed' // two protocols with a median on either side; not part of the analysis

export interface Comparison {
  kind: ComparisonKind
  choice?: string
  first: ProtocolRanking
  second: ProtocolRanking
  winnerChanged: boolean
  reversedModelPairs: number
  modelPairs: number
}

export interface OptionState { value: string; keepsOthers: boolean }

export function sameWinners(first: ProtocolRanking, second: ProtocolRanking): boolean {
  const a = [...first.winners].sort((x, y) => x - y)
  const b = [...second.winners].sort((x, y) => x - y)
  return a.length === b.length && a.every((value, index) => value === b[index])
}

export function reversedModelPairs(first: ProtocolRanking, second: ProtocolRanking): number {
  let reversed = 0
  for (let i = 0; i < first.ranks.length; i += 1) {
    for (let j = i + 1; j < first.ranks.length; j += 1) {
      if ((first.ranks[i] - first.ranks[j]) * (second.ranks[i] - second.ranks[j]) < 0) reversed += 1
    }
  }
  return reversed
}

/** The evaluation choice in which a matched pair differs, or undefined if the pair is not matched. */
export function matchedChoice(task: ExplorerTask, first: number, second: number): string | undefined {
  return task.matched_pairs.find(([a, b]) => (a === first && b === second) || (a === second && b === first))?.[2]
}

/** The rankings the analysis compared: pair-level ranks where the shared units change them. */
export function pairRankings(task: ExplorerTask, first: number, second: number): [ProtocolRanking, ProtocolRanking] {
  for (const pair of task.pair_rankings) {
    if (pair.a === first && pair.b === second) return [pair.ranking_a, pair.ranking_b]
    if (pair.a === second && pair.b === first) return [pair.ranking_b, pair.ranking_a]
  }
  return [task.protocols[first].mean, task.protocols[second].mean]
}

export function compare(task: ExplorerTask, a: Side, b: Side): Comparison {
  let kind: ComparisonKind
  let first: ProtocolRanking
  let second: ProtocolRanking
  let choice: string | undefined
  if (a.protocol === b.protocol) {
    kind = a.aggregation === b.aggregation ? 'same' : 'aggregation'
    choice = kind === 'aggregation' ? 'aggregation' : undefined
    first = task.protocols[a.protocol][a.aggregation]
    second = task.protocols[b.protocol][b.aggregation]
  } else if (a.aggregation === 'mean' && b.aggregation === 'mean') {
    ;[first, second] = pairRankings(task, a.protocol, b.protocol)
    choice = matchedChoice(task, a.protocol, b.protocol)
    kind = choice ? 'matched' : 'other'
  } else {
    kind = 'unanalysed'
    first = task.protocols[a.protocol][a.aggregation]
    second = task.protocols[b.protocol][b.aggregation]
  }
  const n = first.ranks.length
  return {
    kind,
    choice,
    first,
    second,
    winnerChanged: !sameWinners(first, second),
    reversedModelPairs: reversedModelPairs(first, second),
    modelPairs: (n * (n - 1)) / 2,
  }
}

/** All values of one choice in the task, most used first; marks those reachable without changing other choices. */
export function choiceOptions(task: ExplorerTask, choiceKeys: string[], current: number, choice: string): OptionState[] {
  const selected = task.protocols[current].choices
  const others = choiceKeys.filter((key) => key !== choice)
  const usage = new Map<string, number>()
  const reachable = new Set<string>()
  for (const protocol of task.protocols) {
    const value = protocol.choices[choice]
    usage.set(value, (usage.get(value) ?? 0) + protocol.works)
    if (others.every((key) => protocol.choices[key] === selected[key])) reachable.add(value)
  }
  return [...usage.entries()]
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .map(([value]) => ({ value, keepsOthers: reachable.has(value) }))
}

/**
 * The protocol with `value` on `choice` that changes the fewest other choices of `current`.
 * Ties keep the earlier choices (taxonomy order) and then prefer the protocol used by more works.
 */
export function snap(task: ExplorerTask, choiceKeys: string[], current: number, choice: string, value: string): number {
  const selected = task.protocols[current].choices
  let best = -1
  let bestKey: number[] = []
  task.protocols.forEach((protocol, index) => {
    if (protocol.choices[choice] !== value) return
    const differs: number[] = choiceKeys.map((key) => (protocol.choices[key] === selected[key] ? 0 : 1))
    const key = [differs.reduce((sum, d) => sum + d, 0), ...differs, -protocol.works]
    if (best === -1 || lexLess(key, bestKey)) {
      best = index
      bestKey = key
    }
  })
  if (best === -1) throw new Error(`No protocol has ${choice} = ${value}`)
  return best
}

function lexLess(a: number[], b: number[]): boolean {
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] < b[i]
  return false
}

export interface Change { choice: string; from: string; to: string }

export interface Neighbour {
  protocol: number
  /** The evaluation choice the analysis attributes the pair to (a ranking-sensitivity factor). */
  choice: string
  /** Every protocol description that differs; a representation change can bring a compatible metric. */
  changes: Change[]
  winnerChanged: boolean
}

export function changes(task: ExplorerTask, choiceKeys: string[], first: number, second: number): Change[] {
  const own = task.protocols[first].choices
  const theirs = task.protocols[second].choices
  return choiceKeys.filter((key) => own[key] !== theirs[key]).map((key) => ({ choice: key, from: own[key], to: theirs[key] }))
}

/** Protocols that differ from `protocol` in exactly one evaluation choice (the analysis's matched pairs). */
export function neighbours(task: ExplorerTask, choiceKeys: string[], protocol: number): Neighbour[] {
  const found: Neighbour[] = []
  for (const [a, b, choice] of task.matched_pairs) {
    if (a !== protocol && b !== protocol) continue
    const other = a === protocol ? b : a
    const [first, second] = pairRankings(task, protocol, other)
    found.push({
      protocol: other,
      choice,
      changes: changes(task, choiceKeys, protocol, other),
      winnerChanged: !sameWinners(first, second),
    })
  }
  const label = (item: Neighbour) => item.changes.map((change) => change.to).join(' · ')
  return found.sort((x, y) => x.choice.localeCompare(y.choice) || label(x).localeCompare(label(y)))
}

/**
 * The most widely used protocol that has a matched neighbour with a different winner, paired with
 * that neighbour, so the explorer opens on an example where the choice matters.
 */
export function defaultPair(task: ExplorerTask, choiceKeys: string[]): [Side, Side] {
  const byUse = task.protocols.map((_, index) => index).sort((x, y) => task.protocols[y].works - task.protocols[x].works || x - y)
  for (const anchor of byUse) {
    const pick = neighbours(task, choiceKeys, anchor).find((option) => option.winnerChanged)
    if (pick) return [{ protocol: anchor, aggregation: 'mean' }, { protocol: pick.protocol, aggregation: 'mean' }]
  }
  return [{ protocol: byUse[0], aggregation: 'mean' }, { protocol: byUse[0], aggregation: 'median' }]
}

/** Order of models on one side of the bump chart: by rank, ties broken by label. */
export function displayOrder(ranking: ProtocolRanking, labels: string[]): number[] {
  return ranking.ranks
    .map((rank, index) => ({ rank, index }))
    .sort((x, y) => x.rank - y.rank || labels[x.index].localeCompare(labels[y.index]))
    .map((item) => item.index)
}

export function formatRank(rank: number): string {
  return Number.isInteger(rank) ? String(rank) : rank.toFixed(1)
}

export function formatScore(score: number): string {
  if (score === 0) return '0'
  const magnitude = Math.abs(score)
  if (magnitude >= 1000 || magnitude < 0.001) return score.toExponential(2)
  return score.toPrecision(3)
}
