// Shapes of the frozen analysis snapshot in public/data/analyses/evaluation-diversity/,
// written by scPertEval-reproducibility `analyses.web_export`.

export interface Choice { key: string; label: string }

export interface CensusTask {
  name: string
  target_context: 'few-shot' | 'zero-shot'
  works: number
  pairs: number
  protocols: number
  single_work_protocol_fraction: number
  most_common_protocol_work_fraction: number
  disagreeing_pairs: number
  disagreement: number
}

export interface CensusRow {
  task: string
  choice: string
  disagreeing_pairs: number
  pairs: number
  disagreement: number
  distinct_values?: number
  level?: number
  distinct_protocols?: number
}

export interface Census {
  corpus: { works: number; model_papers: number; benchmark_papers: number; competitions: number; distinct_protocols: number }
  min_task_works: number
  choices: Choice[]
  tasks: CensusTask[]
  single_choice: CensusRow[]
  cumulative: CensusRow[]
}

export interface Model { id: string; label: string; baseline: boolean; color: string }

export interface RankingTask {
  id: string
  name: string
  benchmark_name: string
  models: number
  protocols: number
  protocol_pairs: number
  disagreeing_pairs: number
  disagreement: number
  mean_reversed_model_pairs: number
}

export interface FactorRow { choice: string; task: string; matched_pairs: number; winner_changes: number; rate: number; shown: boolean }
export interface ShareRow { task: string; model: string; winner_credit: number; protocols: number; share: number }
export interface SwitchTask { task: string; matched_pairs: number; winner_changes: number; rate: number }
export interface Switch { choice: string; label: string; matched_pairs: number; winner_changes: number; rate: number; tasks: SwitchTask[] }

export interface Ranking {
  tasks: RankingTask[]
  models: Model[]
  choices: Choice[]
  min_factor_pairs: number
  factors: FactorRow[]
  winner_shares: ShareRow[]
  min_switch_pairs: number
  min_switch_task_pairs: number
  switches: Switch[]
}

export interface EvaluationDiversity { census: Census; ranking: Ranking }

export interface ProtocolRanking { scores: number[]; ranks: number[]; winners: number[] }
export type Aggregation = 'mean' | 'median'

export interface ExplorerProtocol {
  id: string
  choices: Record<string, string>
  better: 'higher' | 'lower'
  works: number
  mean: ProtocolRanking
  median: ProtocolRanking
}

export interface PairRanking { a: number; b: number; ranking_a: ProtocolRanking; ranking_b: ProtocolRanking }

export interface ExplorerTask {
  id: string
  name: string
  models: string[]
  protocols: ExplorerProtocol[]
  matched_pairs: [number, number, string][]
  pair_rankings: PairRanking[]
}

export interface Explorer {
  choices: Choice[]
  matched_choice_labels: Record<string, string>
  models: Record<string, Model>
  tasks: ExplorerTask[]
}

export interface AnalysisManifest {
  schema_version: number
  generated_at: string
  generator: { repository: string; module: string; commit: string; dirty: boolean }
  atlas_revision: string
  protocol_universe_atlas_revision: string
  scperteval_revision: string
  ranking_rules: { coverage_threshold: number; primary_aggregation: string; pair_matching: string; winner_tie_credit: string }
}
