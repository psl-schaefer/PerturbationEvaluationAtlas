export const COLORS: Record<string, Record<string, string>> = {
  metricGroup: {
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
}

export function colorFor(field: string, value: string): string {
  return COLORS[field]?.[value] ?? '#9CA3AF'
}

