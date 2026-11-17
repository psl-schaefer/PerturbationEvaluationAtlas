import { useEffect, useState } from 'react'
import { loadAtlasData, loadAtlasManifest } from './data'
import type { AtlasData, Manifest } from './types'

let cachedData: AtlasData | null = null
let cachedPromise: Promise<AtlasData> | null = null
let cachedManifest: Manifest | null = null
let cachedManifestPromise: Promise<Manifest> | null = null

export function atlasData(): Promise<AtlasData> {
  if (cachedData) return Promise.resolve(cachedData)
  cachedPromise ??= loadAtlasData().then((data) => {
    cachedData = data
    return data
  })
  return cachedPromise
}

export function useAtlasData() {
  const [data, setData] = useState<AtlasData | null>(cachedData)
  const [error, setError] = useState('')
  useEffect(() => {
    atlasData().then(setData).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }, [])
  return { data, error }
}

export function useAtlasManifest() {
  const [manifest, setManifest] = useState<Manifest | null>(cachedManifest)
  const [error, setError] = useState('')
  useEffect(() => {
    cachedManifestPromise ??= loadAtlasManifest().then((value) => {
      cachedManifest = value
      return value
    })
    cachedManifestPromise.then(setManifest).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }, [])
  return { manifest, error }
}
