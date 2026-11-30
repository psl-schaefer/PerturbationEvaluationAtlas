export interface OntologyEntityRelationship {
  target: string
  label: string
}

export interface OntologyEntityField {
  name: string
  type: string
  vocabulary_id: string | null
  description: string
}

export interface OntologyEntitySpec {
  id: string
  name: string
  layer: string
  parent: string | null
  cardinality: string
  summary: string
  record_count: number
  rationale: string[]
  relationships: OntologyEntityRelationship[]
  fields: OntologyEntityField[]
}

export interface MatrixBandMapping {
  key: string
  label: string
  source_field: string
  vocabulary_id: string | null
  derivation: string
  grouping_note: string
}

export interface VocabularyTerm {
  value: string
  compact_label: string
  expanded_label: string
  definition: string
  item_count: number
  paper_count: number
  atlas_filter_value: string | null
  framework_page: string | null
}

export interface VocabularyGroup {
  id: string
  title: string
  entity_id: string
  field_path: string
  matrix_band_key: string | null
  atlas_filter_key: string | null
  palette_key: string | null
  framework_page: string | null
  description: string
  count_unit: 'sources' | 'protocols' | 'contexts' | 'pipelines' | 'evidence records'
  values: VocabularyTerm[]
}

export interface CanonicalMetricEntry {
  id: string
  label: string
  definition: string
  default_orientation: string
  allowed_ranking_equivalence_families: string[]
  wide_display_families: string[]
  protocol_count: number
  paper_count: number
  cross_perturbation_only: boolean
  reported_names: string[]
  framework_page: string | null
}

export interface RankingEquivalenceEntry {
  id: string
  label: string
  rationale: string
  wide_display_family: string
  canonical_metrics: string[]
  protocol_count: number
  paper_count: number
}

export interface WideDisplayFamilyEntry {
  id: string
  label: string
  framework_page: string | null
  ranking_equivalence_families: string[]
  canonical_metrics: string[]
  protocol_count: number
  paper_count: number
  cross_perturbation_only: boolean
}

export interface MetricHierarchyData {
  wide_display_families: WideDisplayFamilyEntry[]
  ranking_equivalence_families: RankingEquivalenceEntry[]
  canonical_metrics: CanonicalMetricEntry[]
}

export interface ExampleReportingPipeline {
  id: string
  label: string
  status: string
  step_summary: string
}

export interface OntologyExampleRecord {
  id: string
  title: string
  subtitle: string
  why_notable: string
  paper: string
  paper_title: string
  paper_year: number | null
  protocol_id: string
  metric_reported: string
  metric_canonical: string
  ranking_equivalence_family: string
  wide_display_family: string
  yaml_snippet: string
  matrix_bands: Record<string, string>
  reporting_pipelines: ExampleReportingPipeline[]
  atlas_link: string
}

export interface OntologyReferenceData {
  schema_version: number
  generated_at: string
  summary: {
    entities: number
    vocabulary_groups: number
    vocabulary_terms: number
    canonical_metrics: number
    ranking_equivalence_families: number
    wide_display_families: number
  }
  entities: OntologyEntitySpec[]
  matrix_bands: MatrixBandMapping[]
  vocabularies: VocabularyGroup[]
  metric_hierarchy: MetricHierarchyData
  examples: OntologyExampleRecord[]
}
