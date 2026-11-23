import { useState, type ReactNode } from 'react'
import { MarkdownContent } from '../content'
import { pageMarkdown } from '../contentData'
import './analysis.css'
import { ChartFigure, DotRows, HeatTable, SeriesLegend, type DotRow } from './charts'
import { count, percent } from './format'
import { ANALYSIS_FILES, analysisUrl, useAnalysisData, type AnalysisData } from './data'
import { ProtocolExplorer } from './Explorer'
import { isFewShot, taskColor } from './taskColors'
import type { Census, CensusRow, Ranking } from './types'

const ATLAS_REPOSITORY = 'https://github.com/psl-schaefer/PerturbationEvaluationAtlas'
const SCPERTEVAL_REPOSITORY = 'https://github.com/Virtual-Cell-Research-Community/scPertEval'
const REPRODUCIBILITY_REPOSITORY = 'https://github.com/Virtual-Cell-Research-Community/scPertEval-reproducibility'

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

function taskCase(task: string): string {
  return task.replace(', Few-shot', ', few-shot').replace(', Zero-shot', ', zero-shot')
}

function pairsTooltip(task: string, choice: string, row: CensusRow): ReactNode {
  return (
    <>
      <strong>{taskCase(task)}</strong>
      <span>{choice}: {count(row.disagreeing_pairs)} of {count(row.pairs)} pairs of works disagree ({percent(row.disagreement)})</span>
    </>
  )
}

// Census ---------------------------------------------------------------------------------------------

function censusLegend(census: Census) {
  return census.tasks.map((task) => ({ key: task.name, label: taskCase(task.name), color: taskColor(task.name), hollow: !isFewShot(task.name) }))
}

const SINGLE_CHOICE_TITLE = 'Disagree on this choice alone'
const COMBINED_TITLE = 'Disagree on any of the choices combined so far'

/** Rows of one census panel: the seven choices, then the full protocol below a rule (as in the paper). */
function censusRows(census: Census, mode: 'single' | 'cumulative'): DotRow[] {
  const source = mode === 'single' ? census.single_choice : census.cumulative
  const point = (row: CensusRow, label: string) => ({
    series: row.task,
    value: row.disagreement,
    color: taskColor(row.task),
    hollow: !isFewShot(row.task),
    tooltip: pairsTooltip(row.task, label, row),
  })
  const rows: DotRow[] = census.choices.map((choice, index) => {
    const items = source.filter((row) => row.choice === choice.key)
    const bar = mode === 'single' ? median(items.map((row) => row.disagreement)) : undefined
    return {
      key: choice.key,
      label: mode === 'single' || index === 0 ? choice.label : `+ ${choice.label}`,
      bar,
      barTooltip: bar === undefined ? undefined : <span>Median over tasks: {percent(bar)}</span>,
      points: items.map((row) => point(row, mode === 'single' ? `${choice.label} alone` : `Choices up to ${choice.label.toLowerCase()}`)),
    }
  })
  const full = census.tasks.map((task) => ({ task: task.name, choice: 'full', disagreeing_pairs: task.disagreeing_pairs, pairs: task.pairs, disagreement: task.disagreement }))
  const fullBar = mode === 'single' ? median(full.map((row) => row.disagreement)) : undefined
  rows.push({
    key: 'full',
    label: mode === 'single' ? 'All choices (full protocol)' : '= Full protocol',
    separated: true,
    bar: fullBar,
    barTooltip: fullBar === undefined ? undefined : <span>Median over tasks: {percent(fullBar)}</span>,
    points: full.map((row) => point(row, 'Full protocol')),
  })
  return rows
}

function CensusFigure({ census, highlight, setHighlight }: { census: Census; highlight: string | null; setHighlight: (task: string | null) => void }) {
  const tasks = census.tasks.map((task) => task.name)
  const single = censusRows(census, 'single')
  const cumulative = censusRows(census, 'cumulative')
  const value = (rows: DotRow[], key: string, task: string) => rows.find((row) => row.key === key)?.points?.find((item) => item.series === task)?.value ?? NaN
  return (
    <ChartFigure
      title="Pairs of works that share no evaluation protocol, choice by choice"
      caption={(
        <>
          Points are tasks; filled points are few-shot tasks and open points zero-shot tasks. Left: the grey bar is the median over tasks; rows do not depend on each other.
          Right: each row adds its choice to the rows above it, in taxonomy order, so how much a row adds depends on that order; lines follow one task, and the last step is repeated as the full protocol.
          Hover or tap a point for counts; select a task to highlight it in both panels.
        </>
      )}
      data={(
        <table className="analysis-data-table">
          <thead>
            <tr><th scope="col">Evaluation choice</th>{tasks.map((task) => <th key={task} scope="col">{taskCase(task)}</th>)}</tr>
          </thead>
          <tbody>
            {single.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                {tasks.map((task) => <td key={task}>{percent(value(single, row.key, task))}{row.key === 'full' ? '' : ` (${percent(value(cumulative, row.key, task))} combined)`}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    >
      <SeriesLegend items={censusLegend(census)} active={highlight} onChange={setHighlight} label="Highlight a census task" />
      <div className="analysis-panels">
        <div className="analysis-panel">
          <h4>{SINGLE_CHOICE_TITLE}</h4>
          <DotRows rows={single} ariaLabel={`Pairs of works that ${SINGLE_CHOICE_TITLE.toLowerCase()}`} axisLabel="Pairs of works" highlight={highlight} seriesOrder={tasks} maxLabelWidth={175} narrowBelow={400} />
        </div>
        <div className="analysis-panel">
          <h4>{COMBINED_TITLE}</h4>
          <DotRows rows={cumulative} ariaLabel={`Pairs of works that ${COMBINED_TITLE.toLowerCase()}`} axisLabel="Pairs of works" highlight={highlight} connect seriesOrder={tasks} maxLabelWidth={160} narrowBelow={400} />
        </div>
      </div>
    </ChartFigure>
  )
}

// Ranking ----------------------------------------------------------------------------------------------

function TaskDisagreement({ ranking }: { ranking: Ranking }) {
  const rows: DotRow[] = ranking.tasks.map((task) => ({
    key: task.id,
    label: taskCase(task.name),
    sublabel: task.benchmark_name,
    bar: task.disagreement,
    barColor: taskColor(task.name),
    note: `${count(task.disagreeing_pairs)} / ${count(task.protocol_pairs)}`,
    barTooltip: (
      <>
        <strong>{task.benchmark_name}</strong>
        <span>{count(task.disagreeing_pairs)} of {count(task.protocol_pairs)} protocol pairs select different winners ({percent(task.disagreement)})</span>
        <span>{task.protocols} protocols, {task.models} models; on average {percent(task.mean_reversed_model_pairs)} of model pairs swap order</span>
      </>
    ),
  }))
  return (
    <ChartFigure
      title="Protocol pairs that select different winning models"
      caption="Every pair of protocols within a task, compared on the same predictions. Numbers: pairs with a different winner / all pairs."
    >
      <DotRows rows={rows} ariaLabel="Share of protocol pairs selecting different winners per task" axisLabel="Protocol pairs with a different winner" maxLabelWidth={210} />
    </ChartFigure>
  )
}

function WinnerShares({ ranking }: { ranking: Ranking }) {
  const models = new Map(ranking.models.map((model) => [model.id, model]))
  return (
    <ChartFigure
      title="How often each model wins"
      caption="Share of protocols under which a model wins; ties share the win. Models that never win are omitted."
    >
      <div className="analysis-multiples">
        {ranking.tasks.map((task) => {
          const rows: DotRow[] = ranking.winner_shares
            .filter((row) => row.task === task.id && row.share > 0)
            .sort((a, b) => b.share - a.share)
            .map((row) => {
              const model = models.get(row.model)
              const label = `${model?.label ?? row.model}${model?.baseline ? ' (baseline)' : ''}`
              const wins = Number.isInteger(row.winner_credit) ? count(row.winner_credit) : row.winner_credit.toFixed(1)
              return {
                key: row.model,
                label,
                bar: row.share,
                barColor: model?.color,
                note: `${wins} / ${row.protocols}`,
                barTooltip: <><strong>{label}</strong><span>Wins under {wins} of {row.protocols} protocols ({percent(row.share)})</span></>,
              }
            })
          return (
            <div key={task.id} className="analysis-multiple">
              <h4><span className="analysis-heat-swatch" style={{ background: taskColor(task.name) }} aria-hidden="true" />{taskCase(task.name)}<small>{task.benchmark_name}</small></h4>
              <DotRows rows={rows} ariaLabel={`Winner shares, ${task.benchmark_name}`} axisLabel="Protocols won" maxLabelWidth={150} />
            </div>
          )
        })}
      </div>
    </ChartFigure>
  )
}

function ChoiceSensitivity({ ranking }: { ranking: Ranking }) {
  const columns = ranking.tasks.map((task) => ({ key: task.id, label: taskCase(task.name), sublabel: task.benchmark_name, color: taskColor(task.name) }))
  const rows = ranking.choices
    .map((choice) => ({
      key: choice.key,
      label: choice.label,
      cells: ranking.tasks.map((task) => {
        const row = ranking.factors.find((item) => item.choice === choice.key && item.task === task.id)
        if (!row) return { text: '–', detail: 'no pairs', title: 'No matched pairs' }
        if (!row.shown) return { text: '–', detail: `${row.matched_pairs} pair${row.matched_pairs === 1 ? '' : 's'}`, title: `Only ${row.matched_pairs} matched pair${row.matched_pairs === 1 ? '' : 's'} (fewer than ${ranking.min_factor_pairs})` }
        return { rate: row.rate, text: percent(row.rate), detail: `${count(row.winner_changes)}/${count(row.matched_pairs)}`, title: `${count(row.winner_changes)} of ${count(row.matched_pairs)} matched pairs select a different winner` }
      }),
    }))
  return (
    <ChartFigure
      title="Winner-change rate when one evaluation choice changes"
      caption={`Matched protocol pairs that differ in this choice only. Numbers: pairs with a different winner / matched pairs. Cells with fewer than ${ranking.min_factor_pairs} matched pairs are left empty.`}
    >
      <HeatTable columns={columns} rows={rows} caption="Winner-change rate per evaluation choice and task" />
    </ChartFigure>
  )
}

function Switches({ ranking }: { ranking: Ranking }) {
  const labels = new Map(ranking.choices.map((choice) => [choice.key, choice.label]))
  const tasks = new Map(ranking.tasks.map((task) => [task.id, task]))
  const order = ranking.choices.map((choice) => choice.key)
  const switches = [...ranking.switches].sort((a, b) => order.indexOf(a.choice) - order.indexOf(b.choice) || b.rate - a.rate)
  const rows: DotRow[] = switches.map((item) => ({
    key: `${item.choice}-${item.label}`,
    label: item.label,
    group: labels.get(item.choice) ?? item.choice,
    bar: item.rate,
    note: `${item.winner_changes}/${item.matched_pairs}`,
    barTooltip: <><strong>{item.label}</strong><span>All tasks: {item.winner_changes} of {item.matched_pairs} matched pairs select a different winner ({percent(item.rate)})</span></>,
    points: item.tasks.map((point) => {
      const task = tasks.get(point.task)
      const name = task?.name ?? point.task
      return {
        series: name,
        value: point.rate,
        color: taskColor(name),
        hollow: !isFewShot(name),
        tooltip: <><strong>{task?.benchmark_name}</strong><span>{item.label}: {point.winner_changes} of {point.matched_pairs} pairs ({percent(point.rate)})</span></>,
      }
    }),
  }))
  return (
    <ChartFigure
      title="Winner changes for specific switches"
      caption={`Grey bars pool all tasks; points show tasks with at least ${ranking.min_switch_task_pairs} matched pairs. Switches with at least ${ranking.min_switch_pairs} matched pairs over all tasks are shown.`}
    >
      <SeriesLegend items={ranking.tasks.map((task) => ({ key: task.name, label: `${taskCase(task.name)} · ${task.benchmark_name}`, color: taskColor(task.name), hollow: !isFewShot(task.name) }))} active={null} onChange={() => undefined} label="Benchmark tasks" />
      <DotRows rows={rows} ariaLabel="Winner-change rate for specific switches" axisLabel="Matched protocol pairs selecting a different winner" seriesOrder={ranking.tasks.map((task) => task.name)} maxLabelWidth={280} />
    </ChartFigure>
  )
}

function Provenance({ data }: { data: AnalysisData }) {
  const { manifest } = data
  const short = (revision: string) => revision.slice(0, 7)
  return (
    <div className="analysis-provenance">
      <dl>
        <div><dt>Atlas snapshot</dt><dd><a href={`${ATLAS_REPOSITORY}/tree/${manifest.atlas_revision}`} target="_blank" rel="noreferrer"><code>{short(manifest.atlas_revision)}</code></a></dd></div>
        <div><dt>scPertEval</dt><dd><a href={`${SCPERTEVAL_REPOSITORY}/tree/${manifest.scperteval_revision}`} target="_blank" rel="noreferrer"><code>{short(manifest.scperteval_revision)}</code></a></dd></div>
        <div><dt>Exported by</dt><dd><a href={`${REPRODUCIBILITY_REPOSITORY}/tree/${manifest.generator.commit}/analyses/web_export`} target="_blank" rel="noreferrer"><code>{short(manifest.generator.commit)}</code></a>, {manifest.generated_at.slice(0, 10)}</dd></div>
        <div><dt>Pair matching</dt><dd>{manifest.ranking_rules.pair_matching}; coverage ≥ {percent(manifest.ranking_rules.coverage_threshold)}</dd></div>
      </dl>
      <p>
        Download the snapshot: <a href={analysisUrl(ANALYSIS_FILES.summaries)} download>summaries</a> · <a href={analysisUrl(ANALYSIS_FILES.explorer)} download>protocol rankings</a> · <a href={analysisUrl(ANALYSIS_FILES.manifest)} download>manifest with checksums</a>
      </p>
    </div>
  )
}

// Page -------------------------------------------------------------------------------------------------

type ChartRender = (data: AnalysisData, highlight: string | null, setHighlight: (task: string | null) => void) => ReactNode

/** Charts that content/pages/evaluation-diversity.md places with ```chart blocks (ids in content/charts.json). */
// oxlint-disable-next-line react/only-export-components -- the registry is checked against content/charts.json in tests
export const CHARTS: Record<string, ChartRender> = {
  'census-disagreement': (data, highlight, setHighlight) => <CensusFigure census={data.summaries.census} highlight={highlight} setHighlight={setHighlight} />,
  'ranking-task-disagreement': (data) => <TaskDisagreement ranking={data.summaries.ranking} />,
  'ranking-winner-shares': (data) => <WinnerShares ranking={data.summaries.ranking} />,
  'ranking-choice-sensitivity': (data) => <ChoiceSensitivity ranking={data.summaries.ranking} />,
  'ranking-switches': (data) => <Switches ranking={data.summaries.ranking} />,
  'protocol-explorer': (data) => <ProtocolExplorer explorer={data.explorer} />,
  'analysis-provenance': (data) => <Provenance data={data} />,
}

export function EvaluationDiversityPage() {
  const { data, error } = useAnalysisData()
  const [highlight, setHighlight] = useState<string | null>(null)
  const markdown = pageMarkdown('evaluation-diversity') ?? ''
  const headingMatch = markdown.match(/^# (.+)\n+/)
  const title = headingMatch?.[1]?.trim() ?? 'Evaluation diversity'
  const withoutHeading = headingMatch ? markdown.slice(headingMatch[0].length) : markdown
  const sectionStart = withoutHeading.search(/^## /m)
  const lead = (sectionStart === -1 ? withoutHeading : withoutHeading.slice(0, sectionStart)).trim()
  const body = sectionStart === -1 ? '' : withoutHeading.slice(sectionStart).trim()

  const chart = (id: string): ReactNode => {
    if (error) return <p className="analysis-state">Could not load the analysis data: {error}</p>
    if (!data) return <p className="analysis-state">Loading analysis data…</p>
    const render = CHARTS[id]
    return render ? render(data, highlight, setHighlight) : null
  }

  return (
    <div className="analysis-page page-width">
      <header className="page-hero compact">
        <p className="page-kicker">Analysis</p>
        <h1>{title}</h1>
        {lead ? <MarkdownContent markdown={lead} showReferences={false} /> : null}
      </header>
      <article className="editorial-page analysis-body">
        <MarkdownContent markdown={body} showReferences={false} chart={chart} />
      </article>
    </div>
  )
}
