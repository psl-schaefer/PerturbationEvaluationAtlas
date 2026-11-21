export const COLORS: Record<string, Record<string, string>> = {
  metricGroup: {
    'Expression centroid': '#0072B2', 'Marginal distribution': '#CC79A7',
    'Joint distribution': '#9C4F96', 'Differential expression': '#D55E00',
    'Cell composition': '#009E73', Other: '#8C8C8C',
    correlation: '#0072B2', error: '#E69F00',
    'direction/classification': '#009E73', 'DE retrieval': '#D55E00',
    distribution: '#CC79A7', 'identity retrieval': '#56B4E9',
    'cross-perturbation': '#6F4E7C', other: '#8C8C8C',
  },
  population: {
    PBULK: '#6A51A3', DE: '#9E9AC8', SC: '#3F007D',
    COMP: '#807DBA', VAR: '#B3A2D2', other: '#BDBDBD',
  },
  referencePopulation: {
    none: '#B3CDE3', controls: '#01665E', perturbations: '#5AB4AC', other: '#BDBDBD',
  },
  featureSet: {
    All: '#C2E699', DEG: '#E6550D', HVG: '#FDAE6B', HEG: '#FDD0A2',
    Curated: '#8C6D31', Other: '#BDBDBD',
  },
  deObject: {
    'N/A': '#ECEFF1', 'DE score': '#FDD49E', 'DE ranking': '#FDBB84',
    'DEG set': '#FC8D59', 'DEG direction': '#D7301F',
    'Pending evidence review': '#BDBDBD',
  },
  crossPerturbation: {
    'Per condition': '#D9F0D3', 'Identity Matching': '#7B3294',
    'Relational Structure': '#C2A5CF', 'Effect Size Agreement': '#A6DBA0',
    'Hit Retrieval': '#5AAE61', 'Pooled Response': '#1B7837',
  },
  size: {
    'N/A': '#ECEFF1', '1-50': '#D9D9D9', '51-250': '#BDBDBD',
    '251-1000': '#969696', '>1000': '#636363', variable: '#7D7D7D',
    'truth-set-sized': '#8A8A8A',
  },
  space: {
    GEX: '#7A0177', PCA: '#C51B8A', NLE: '#E7298A', FM: '#F768A1',
    BIO: '#FA9FB5', OTHER: '#FCC5C0',
  },
  weighting: { uniform: '#D2C4E8', weighted: '#252525' },
  targetPolicy: {
    ordinary: '#80B1D3', exclude_own_target: '#FB8072',
    exclude_all_panel_targets: '#E31A1C', force_include_target: '#33A02C',
    not_applicable: '#ECEFF1', unspecified: '#BDBDBD',
  },
}

export function colorFor(field: string, value: string): string {
  return COLORS[field]?.[value] ?? '#9CA3AF'
}

