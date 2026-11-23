import { useEffect, useMemo, useState } from 'react'
import { count } from './format'
import { useElementWidth, useTooltip } from './hooks'
import {
  changes,
  compare,
  defaultPair,
  displayOrder,
  formatRank,
  formatScore,
  neighbours,
  snap,
  choiceOptions,
  type Comparison,
  type Side,
} from './pairs'
import { taskColor } from './taskColors'
import type { Aggregation, Explorer, ExplorerTask, ProtocolRanking } from './types'

const QUERY_KEYS = ['task', 'a', 'b', 'agg'] as const

function readQuery(): Record<string, string> {
  const hash = window.location.hash
  const start = hash.indexOf('?')
  if (start === -1) return {}
  const params = new URLSearchParams(hash.slice(start + 1).split('#')[0])
  return Object.fromEntries(QUERY_KEYS.flatMap((key) => (params.get(key) ? [[key, params.get(key) as string]] : [])))
}

function writeQuery(task: ExplorerTask, a: Side, b: Side) {
  const hash = window.location.hash
  const path = hash.split('?')[0].split('#').slice(0, 2).join('#') || '#/analysis/evaluation-diversity'
  const params = new URLSearchParams({
    task: task.id,
    a: task.protocols[a.protocol].id,
    b: task.protocols[b.protocol].id,
    agg: `${a.aggregation}.${b.aggregation}`,
  })
  // replaceState does not fire hashchange, so the router keeps its scroll position.
  window.history.replaceState(window.history.state, '', `${path}?${params.toString()}`)
}

function initialState(explorer: Explorer, choiceKeys: string[]): { task: number; a: Side; b: Side } {
  const query = readQuery()
  const taskIndex = Math.max(0, explorer.tasks.findIndex((task) => task.id === query.task))
  const task = explorer.tasks[taskIndex]
  const [fallbackA, fallbackB] = defaultPair(task, choiceKeys)
  const find = (id: string | undefined) => task.protocols.findIndex((protocol) => protocol.id === id)
  const [aggA, aggB] = (query.agg ?? '').split('.')
  const aggregation = (value: string | undefined): Aggregation => (value === 'median' ? 'median' : 'mean')
  const a = find(query.a)
  const b = find(query.b)
  if (a === -1 || b === -1) return { task: taskIndex, a: fallbackA, b: fallbackB }
  return { task: taskIndex, a: { protocol: a, aggregation: aggregation(aggA) }, b: { protocol: b, aggregation: aggregation(aggB) } }
}

export function ProtocolExplorer({ explorer }: { explorer: Explorer }) {
  const choiceKeys = useMemo(() => explorer.choices.map((choice) => choice.key), [explorer])
  const [state, setState] = useState(() => initialState(explorer, choiceKeys))
  const [mode, setMode] = useState<'one' | 'several'>('one')
  const task = explorer.tasks[state.task]
  const comparison = compare(task, state.a, state.b)
  const labels = task.models.map((model) => explorer.models[model].label)

  // Keep the view shareable: the URL always names the task and both protocols.
  useEffect(() => {
    writeQuery(task, state.a, state.b)
  }, [task, state])

  const setTask = (index: number) => {
    const [a, b] = defaultPair(explorer.tasks[index], choiceKeys)
    setState({ task: index, a, b })
  }
  const setA = (a: Side) => {
    if (mode === 'one') {
      const options = neighbours(task, choiceKeys, a.protocol)
      const keep = options.find((option) => option.protocol === state.b.protocol)
      const pick = keep ?? options.find((option) => option.winnerChanged) ?? options[0]
      setState({ ...state, a, b: pick ? { protocol: pick.protocol, aggregation: a.aggregation } : { protocol: a.protocol, aggregation: a.aggregation === 'mean' ? 'median' : 'mean' } })
    } else {
      setState({ ...state, a })
    }
  }

  return (
    <div className="explorer">
      <div className="explorer-tasks" role="radiogroup" aria-label="Benchmark task">
        {explorer.tasks.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={index === state.task}
            onClick={() => setTask(index)}
            style={{ ['--task-color' as string]: taskColor(item.name) }}
          >
            <strong>{item.name}</strong>
            <span>{item.protocols.length} protocols · {item.models.length} models</span>
          </button>
        ))}
      </div>

      <div className="explorer-sides">
        <section className="explorer-side" aria-labelledby="explorer-a">
          <h3 id="explorer-a"><span className="explorer-badge">A</span> First protocol</h3>
          <ProtocolSelects explorer={explorer} task={task} side={state.a} onChange={setA} highlightAgainst={null} />
        </section>

        <section className="explorer-side" aria-labelledby="explorer-b">
          <div className="explorer-side-head">
            <h3 id="explorer-b"><span className="explorer-badge">B</span> Second protocol</h3>
            <div className="explorer-mode" role="tablist" aria-label="How to choose the second protocol">
              <button type="button" role="tab" aria-selected={mode === 'one'} onClick={() => setMode('one')}>Change one choice</button>
              <button type="button" role="tab" aria-selected={mode === 'several'} onClick={() => setMode('several')}>Change several</button>
            </div>
          </div>
          {mode === 'one' ? (
            <NeighbourPicker explorer={explorer} task={task} a={state.a} b={state.b} onChange={(b) => setState({ ...state, b })} />
          ) : (
            <ProtocolSelects explorer={explorer} task={task} side={state.b} onChange={(b) => setState({ ...state, b })} highlightAgainst={state.a.protocol} />
          )}
        </section>
      </div>

      <div className="explorer-actions">
        <button type="button" onClick={() => setState({ ...state, a: state.b, b: state.a })}>⇄ Swap A and B</button>
      </div>

      <ExplorerSummary explorer={explorer} task={task} a={state.a} b={state.b} comparison={comparison} labels={labels} />
      <BumpChart explorer={explorer} task={task} comparison={comparison} a={state.a} b={state.b} />
    </div>
  )
}

function ProtocolSelects({ explorer, task, side, onChange, highlightAgainst }: { explorer: Explorer; task: ExplorerTask; side: Side; onChange: (side: Side) => void; highlightAgainst: number | null }) {
  const choiceKeys = explorer.choices.map((choice) => choice.key)
  const protocol = task.protocols[side.protocol]
  const reference = highlightAgainst === null ? null : task.protocols[highlightAgainst]
  return (
    <div className="explorer-selects">
      {explorer.choices.map((choice) => {
        const options = choiceOptions(task, choiceKeys, side.protocol, choice.key)
        const kept = options.filter((option) => option.keepsOthers)
        const moved = options.filter((option) => !option.keepsOthers)
        const differs = reference ? reference.choices[choice.key] !== protocol.choices[choice.key] : false
        const id = `select-${highlightAgainst === null ? 'a' : 'b'}-${choice.key}`
        return (
          <label key={choice.key} htmlFor={id} className={differs ? 'differs' : ''}>
            <span>{choice.label}</span>
            <select
              id={id}
              value={protocol.choices[choice.key]}
              disabled={options.length === 1}
              onChange={(event) => onChange({ ...side, protocol: snap(task, choiceKeys, side.protocol, choice.key, event.target.value) })}
            >
              <optgroup label="Keeps the other choices">
                {kept.map((option) => <option key={option.value} value={option.value}>{option.value}</option>)}
              </optgroup>
              {moved.length ? (
                <optgroup label="Also changes other choices">
                  {moved.map((option) => <option key={option.value} value={option.value}>{option.value}</option>)}
                </optgroup>
              ) : null}
            </select>
          </label>
        )
      })}
      <label htmlFor={`aggregation-${highlightAgainst === null ? 'a' : 'b'}`}>
        <span>Aggregation across perturbations</span>
        <select id={`aggregation-${highlightAgainst === null ? 'a' : 'b'}`} value={side.aggregation} onChange={(event) => onChange({ ...side, aggregation: event.target.value as Aggregation })}>
          <option value="mean">Mean</option>
          <option value="median">Median</option>
        </select>
      </label>
    </div>
  )
}

function NeighbourPicker({ explorer, task, a, b, onChange }: { explorer: Explorer; task: ExplorerTask; a: Side; b: Side; onChange: (side: Side) => void }) {
  const choiceKeys = explorer.choices.map((choice) => choice.key)
  const options = neighbours(task, choiceKeys, a.protocol)
  const groups = new Map<string, typeof options>()
  for (const option of options) groups.set(option.choice, [...(groups.get(option.choice) ?? []), option])
  const own = task.protocols[a.protocol]
  const otherAggregation: Aggregation = a.aggregation === 'mean' ? 'median' : 'mean'
  const aggregationChanged = compare(task, a, { protocol: a.protocol, aggregation: otherAggregation }).winnerChanged
  const order = [...Object.keys(explorer.matched_choice_labels)]
  const isSelected = (protocol: number, aggregation: Aggregation) => b.protocol === protocol && b.aggregation === aggregation
  return (
    <div className="explorer-neighbours">
      <p className="explorer-hint">
        Protocols that differ from A in one evaluation choice. <span className="explorer-dot" aria-hidden="true">●</span> marks a change of winner.
      </p>
      {order.filter((choice) => groups.has(choice) || choice === 'aggregation').map((choice) => (
        <div key={choice} className="explorer-group">
          <h4>{explorer.matched_choice_labels[choice]}</h4>
          <div className="explorer-chips">
            {choice === 'aggregation' ? (
              <Chip
                selected={isSelected(a.protocol, otherAggregation)}
                changed={aggregationChanged}
                onClick={() => onChange({ protocol: a.protocol, aggregation: otherAggregation })}
                label={otherAggregation === 'median' ? 'Median' : 'Mean'}
                title={`${a.aggregation === 'mean' ? 'Mean' : 'Median'} → ${otherAggregation === 'median' ? 'Median' : 'Mean'}`}
              />
            ) : (groups.get(choice) ?? []).map((option) => (
              <Chip
                key={option.protocol}
                selected={isSelected(option.protocol, 'mean')}
                changed={option.winnerChanged}
                onClick={() => onChange({ protocol: option.protocol, aggregation: 'mean' })}
                label={option.changes.map((change) => change.to).join(' · ')}
                title={option.changes.map((change) => `${explorer.choices.find((item) => item.key === change.choice)?.label}: ${change.from} → ${change.to}`).join('\n')}
              />
            ))}
          </div>
        </div>
      ))}
      {options.length === 0 ? <p className="explorer-hint">No protocol in this task differs from A in exactly one choice ({own.choices.metric}); compare its aggregation, or change several choices.</p> : null}
    </div>
  )
}

function Chip({ label, title, selected, changed, onClick }: { label: string; title: string; selected: boolean; changed: boolean; onClick: () => void }) {
  return (
    <button type="button" className="explorer-chip" aria-pressed={selected} title={title} onClick={onClick}>
      {changed ? <span className="explorer-dot" aria-hidden="true">●</span> : null}
      {label}
      {changed ? <span className="sr-only"> (winner changes)</span> : null}
    </button>
  )
}

function winnerNames(ranking: ProtocolRanking, labels: string[]): string {
  const names = ranking.winners.map((index) => labels[index])
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} (tied)` : names[0]
}

function describe(task: ExplorerTask, side: Side): string {
  const choices = task.protocols[side.protocol].choices
  return `${choices.metric}, ${choices.representation.toLowerCase()}, ${choices.effect_isolation.toLowerCase()}, ${choices.feature_selection}${side.aggregation === 'median' ? ', median' : ''}`
}

function ExplorerSummary({ explorer, task, a, b, comparison, labels }: { explorer: Explorer; task: ExplorerTask; a: Side; b: Side; comparison: Comparison; labels: string[] }) {
  if (comparison.kind === 'same') {
    return <p className="explorer-summary">A and B are the same protocol. Pick a different second protocol.</p>
  }
  const choiceKeys = explorer.choices.map((choice) => choice.key)
  const changed = a.protocol === b.protocol ? [] : changes(task, choiceKeys, a.protocol, b.protocol)
  const choiceLabel = (key: string) => (explorer.matched_choice_labels[key] ?? key).toLowerCase()
  const winners = comparison.winnerChanged
    ? <>The winner changes from <strong>{winnerNames(comparison.first, labels)}</strong> to <strong>{winnerNames(comparison.second, labels)}</strong>.</>
    : <>Both protocols select <strong>{winnerNames(comparison.first, labels)}</strong>.</>
  let context: string
  if (comparison.kind === 'aggregation') context = 'Same protocol, aggregated across perturbations by mean and by median. The analysis compares these for every protocol.'
  else if (comparison.kind === 'matched') context = `The protocols differ only in ${choiceLabel(comparison.choice ?? '')}, so they form one of the analysis's matched pairs.`
  else if (comparison.kind === 'other') context = `The protocols differ in ${changed.length} evaluation choices (${changed.map((change) => choiceLabel(change.choice)).join(', ')}). The analysis counts this pair in the overall disagreement, not in a single choice.`
  else context = 'The analysis compares different protocols only under mean aggregation, so this pair is for exploration and is not part of the reported numbers.'
  return (
    <div className="explorer-summary" aria-live="polite">
      <p>{winners} {count(comparison.reversedModelPairs)} of {count(comparison.modelPairs)} model pairs swap order.</p>
      <p className="explorer-context">{context}</p>
      <p className="sr-only">A: {describe(task, a)}. B: {describe(task, b)}.</p>
    </div>
  )
}

function BumpChart({ explorer, task, comparison, a, b }: { explorer: Explorer; task: ExplorerTask; comparison: Comparison; a: Side; b: Side }) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const tooltip = useTooltip()
  const [active, setActive] = useState<number | null>(null)
  const models = task.models.map((model) => explorer.models[model])
  const labels = models.map((model) => model.label)
  const orderA = displayOrder(comparison.first, labels)
  const orderB = displayOrder(comparison.second, labels)
  const winners = new Set([...comparison.first.winners, ...comparison.second.winners])
  const narrow = width < 520
  const labelWidth = narrow ? 112 : 170
  const top = 40
  const step = narrow ? 26 : 28
  const height = top + step * models.length + 8
  const xA = labelWidth
  const xB = Math.max(labelWidth + 80, width - labelWidth)
  const yOf = (order: number[], model: number) => top + step * order.indexOf(model) + step / 2
  const protocolA = task.protocols[a.protocol]
  const protocolB = task.protocols[b.protocol]
  const direction = (better: string) => (better === 'higher' ? 'higher is better' : 'lower is better')
  const color = (model: number) => (winners.has(model) ? models[model].color : 'var(--bump-muted)')

  const showTip = (model: number) => {
    setActive(model)
    tooltip.show(Math.max(0, width / 2 - 110), yOf(orderA, model) + 14, (
      <>
        <strong>{labels[model]}{models[model].baseline ? ' (baseline)' : ''}</strong>
        <span>A: rank {formatRank(comparison.first.ranks[model])}, score {formatScore(comparison.first.scores[model])} ({direction(protocolA.better)})</span>
        <span>B: rank {formatRank(comparison.second.ranks[model])}, score {formatScore(comparison.second.scores[model])} ({direction(protocolB.better)})</span>
      </>
    ))
  }
  const hide = () => {
    setActive(null)
    tooltip.hide()
  }

  return (
    <figure className="analysis-figure explorer-bump">
      <figcaption className="analysis-figure-title">Model ranks under A and B</figcaption>
      <div className="analysis-chart" ref={ref}>
        {width > 0 ? (
          <svg width={width} height={height} role="img" aria-label={`Ranks of ${models.length} models under protocols A and B`} onPointerLeave={hide}>
            <text className="bump-header" x={xA} y={18} textAnchor="end">A</text>
            <text className="bump-header" x={xB} y={18}>B</text>
            <text className="bump-subheader" x={xA} y={32} textAnchor="end">{a.aggregation === 'mean' ? 'Mean' : 'Median'} · rank</text>
            <text className="bump-subheader" x={xB} y={32}>rank · {b.aggregation === 'mean' ? 'Mean' : 'Median'}</text>
            {models.map((model, index) => {
              const y1 = yOf(orderA, index)
              const y2 = yOf(orderB, index)
              const dx = (xB - xA) / 2.4
              const dimmed = active !== null && active !== index
              return (
                <g key={model.id} className={winners.has(index) ? 'bump-line winner' : 'bump-line'} style={{ opacity: dimmed ? 0.25 : 1 }} onPointerEnter={() => showTip(index)} onClick={() => showTip(index)}>
                  <path d={`M ${xA + 8} ${y1} C ${xA + 8 + dx} ${y1}, ${xB - 8 - dx} ${y2}, ${xB - 8} ${y2}`} style={{ stroke: color(index) }} />
                  <path className="bump-hit" d={`M ${xA + 8} ${y1} C ${xA + 8 + dx} ${y1}, ${xB - 8 - dx} ${y2}, ${xB - 8} ${y2}`} />
                  <circle cx={xA + 8} cy={y1} r={4} style={{ fill: color(index) }} />
                  <circle cx={xB - 8} cy={y2} r={4} style={{ fill: color(index) }} />
                  <text className="bump-label" x={xA - 4} y={y1 + 4} textAnchor="end">
                    {labels[index]} <tspan className="bump-rank">{formatRank(comparison.first.ranks[index])}</tspan>
                  </text>
                  <text className="bump-label" x={xB + 4} y={y2 + 4}>
                    <tspan className="bump-rank">{formatRank(comparison.second.ranks[index])}</tspan> {labels[index]}
                  </text>
                </g>
              )
            })}
          </svg>
        ) : null}
        {tooltip.element}
      </div>
      <p className="analysis-figure-caption">
        Rank 1 is best. Models that win under A or B are coloured; all other models are grey. Hover or tap a line for scores.
      </p>
    </figure>
  )
}
