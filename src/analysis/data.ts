import { useEffect, useState } from 'react'
import type { AnalysisManifest, EvaluationDiversity, Explorer } from './types'

const ROOT = 'data/analyses/evaluation-diversity'

export const ANALYSIS_FILES = {
  summaries: `${ROOT}/evaluation-diversity.json`,
  explorer: `${ROOT}/protocol-explorer.json`,
  manifest: `${ROOT}/manifest.json`,
} as const

export function analysisUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`
}

const cache = new Map<string, Promise<unknown>>()

function load<T>(path: string): Promise<T> {
  let pending = cache.get(path)
  if (!pending) {
    // Revalidate so a republished snapshot is never mixed with a cached older file.
    pending = fetch(analysisUrl(path), { cache: 'no-cache' }).then((response) => {
      if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`)
      return response.json()
    })
    pending.catch(() => cache.delete(path))
    cache.set(path, pending)
  }
  return pending as Promise<T>
}

export interface AnalysisData { summaries: EvaluationDiversity; explorer: Explorer; manifest: AnalysisManifest }

export function useAnalysisData() {
  const [data, setData] = useState<AnalysisData | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([
      load<EvaluationDiversity>(ANALYSIS_FILES.summaries),
      load<Explorer>(ANALYSIS_FILES.explorer),
      load<AnalysisManifest>(ANALYSIS_FILES.manifest),
    ]).then(([summaries, explorer, manifest]) => {
      if (!active) return
      if (manifest.schema_version !== 1) throw new Error(`Unsupported analysis snapshot schema ${manifest.schema_version}`)
      setData({ summaries, explorer, manifest })
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : String(reason))
    })
    return () => { active = false }
  }, [])
  return { data, error }
}
