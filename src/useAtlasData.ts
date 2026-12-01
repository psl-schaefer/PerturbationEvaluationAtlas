import { useEffect, useState } from 'react'
import { loadAtlasData, loadAtlasEvidence, loadAtlasManifest, loadAtlasReportingPipelines } from './data'
import type { AtlasData, Evidence, Manifest, ReportingPipeline } from './types'

let cachedData: AtlasData | null = null
let cachedPromise: Promise<AtlasData> | null = null
let cachedEvidence: Evidence[] | null = null
let cachedEvidencePromise: Promise<Evidence[]> | null = null
let cachedReportingPipelines: ReportingPipeline[] | null = null
let cachedReportingPipelinesPromise: Promise<ReportingPipeline[]> | null = null
let cachedManifest: Manifest | null = null
let cachedManifestPromise: Promise<Manifest> | null = null

export function atlasManifest(): Promise<Manifest> {
  if (cachedManifest) return Promise.resolve(cachedManifest)
  cachedManifestPromise ??= loadAtlasManifest().then((value) => {
    cachedManifest = value
    return value
  }).catch((reason: unknown) => {
    cachedManifestPromise = null
    throw reason
  })
  return cachedManifestPromise
}

export function atlasData(): Promise<AtlasData> {
  if (cachedData) return Promise.resolve(cachedData)
  cachedPromise ??= loadAtlasData(cachedManifest).then((data) => {
    cachedData = data
    cachedManifest = data.manifest
    return data
  }).catch((reason: unknown) => {
    cachedPromise = null
    throw reason
  })
  return cachedPromise
}

export function atlasEvidence(): Promise<Evidence[]> {
  if (cachedEvidence) return Promise.resolve(cachedEvidence)
  cachedEvidencePromise ??= loadAtlasEvidence().then((evidence) => {
    cachedEvidence = evidence
    return evidence
  }).catch((reason: unknown) => {
    cachedEvidencePromise = null
    throw reason
  })
  return cachedEvidencePromise
}

export function atlasReportingPipelines(): Promise<ReportingPipeline[]> {
  if (cachedReportingPipelines) return Promise.resolve(cachedReportingPipelines)
  cachedReportingPipelinesPromise ??= loadAtlasReportingPipelines().then((pipelines) => {
    cachedReportingPipelines = pipelines
    return pipelines
  }).catch((reason: unknown) => {
    cachedReportingPipelinesPromise = null
    throw reason
  })
  return cachedReportingPipelinesPromise
}

export function useAtlasData() {
  const [data, setData] = useState<AtlasData | null>(cachedData)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    atlasData().then((value) => {
      if (active) setData(value)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : String(reason))
    })
    return () => { active = false }
  }, [])
  return { data, error }
}

export function useAtlasEvidence() {
  const [evidence, setEvidence] = useState<Evidence[] | null>(cachedEvidence)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    atlasEvidence().then((value) => {
      if (active) setEvidence(value)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : String(reason))
    })
    return () => { active = false }
  }, [])
  return { evidence, error }
}

export function useAtlasReportingPipelines() {
  const [reportingPipelines, setReportingPipelines] = useState<ReportingPipeline[] | null>(cachedReportingPipelines)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    atlasReportingPipelines().then((value) => {
      if (active) setReportingPipelines(value)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : String(reason))
    })
    return () => { active = false }
  }, [])
  return { reportingPipelines, error }
}

export function useAtlasManifest() {
  const [manifest, setManifest] = useState<Manifest | null>(cachedManifest)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    atlasManifest().then((value) => {
      if (active) setManifest(value)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : String(reason))
    })
    return () => { active = false }
  }, [])
  return { manifest, error }
}
