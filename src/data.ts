import type { AtlasData } from './types'

async function json<T>(path: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${path}`)
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`)
  return response.json() as Promise<T>
}

export async function loadAtlasData(): Promise<AtlasData> {
  const [papers, protocols, contexts, evidence, datasets, manifest] =
    await Promise.all([
      json<AtlasData['papers']>('papers.json'),
      json<AtlasData['protocols']>('protocols.json'),
      json<AtlasData['contexts']>('contexts.json'),
      json<AtlasData['evidence']>('evidence.json'),
      json<AtlasData['datasets']>('datasets.json'),
      json<AtlasData['manifest']>('manifest.json'),
    ])
  return { papers, protocols, contexts, evidence, datasets, manifest }
}

