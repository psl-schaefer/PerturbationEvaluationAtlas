// Census tasks keep the colours of the manuscript figures (Okabe–Ito). Each colour is a CSS
// variable so the dark theme can re-step the blues that are too dark on a dark surface.
const TASK_VARIABLES: Record<string, string> = {
  'Genetic single, Few-shot': '--task-genetic-single-few',
  'Genetic single, Zero-shot': '--task-genetic-single-zero',
  'Genetic combination, Few-shot': '--task-genetic-combination',
  'Chemical single, Few-shot': '--task-chemical-single-few',
  'Chemical single, Zero-shot': '--task-chemical-single-zero',
  'Biological single, Few-shot': '--task-biological',
  'Biological single, Zero-shot': '--task-biological',
}

export function taskColor(task: string): string {
  const variable = TASK_VARIABLES[task]
  return variable ? `var(${variable})` : 'var(--muted)'
}

export function isFewShot(task: string): boolean {
  return task.endsWith('Few-shot')
}
