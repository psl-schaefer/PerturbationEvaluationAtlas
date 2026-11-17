import type { AtlasData, Manifest } from './types'

async function json<T>(path: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${path}`)
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`)
  return response.json() as Promise<T>
}

export async function loadAtlasData(): Promise<AtlasData> {
  const [papers, protocols, contexts, evidence, reportingPipelines, datasets, manifest] =
    await Promise.all([
      json<AtlasData['papers']>('papers.json'),
      json<AtlasData['protocols']>('protocols.json'),
      json<AtlasData['contexts']>('contexts.json'),
      json<AtlasData['evidence']>('evidence.json'),
      json<AtlasData['reportingPipelines']>('reporting_pipelines.json'),
      json<AtlasData['datasets']>('datasets.json'),
      json<AtlasData['manifest']>('manifest.json'),
    ])
  if (manifest.schema_version !== 3) {
    throw new Error(`Unsupported atlas schema ${manifest.schema_version}; expected v3`)
  }
  return { papers, protocols, contexts, evidence, reportingPipelines, datasets, manifest }
}

export async function loadAtlasManifest(): Promise<Manifest> {
  const manifest = await json<Manifest>('manifest.json')
  if (manifest.schema_version !== 3) {
    throw new Error(`Unsupported atlas schema ${manifest.schema_version}; expected v3`)
  }
  return manifest
}

