export function percent(value: number): string {
  return Number.isFinite(value) ? `${Math.round(value * 100)}%` : '–'
}

export function count(value: number): string {
  return value.toLocaleString('en-US')
}
