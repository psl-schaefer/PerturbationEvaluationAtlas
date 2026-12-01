import type { OntologyReferenceData } from './ontologyReferenceTypes'
import type { AtlasData, Evidence, Manifest, ReportingPipeline } from './types'

async function json<T>(path: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${path}`)
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`)
  return response.json() as Promise<T>
}

export async function loadAtlasData(existingManifest?: Manifest | null): Promise<AtlasData> {
  const [papers, protocols, contexts, datasets, manifest] =
    await Promise.all([
      json<AtlasData['papers']>('papers.json'),
      json<AtlasData['protocols']>('protocols.json'),
      json<AtlasData['contexts']>('contexts.json'),
      json<AtlasData['datasets']>('datasets.json'),
      existingManifest ? Promise.resolve(existingManifest) : loadAtlasManifest(),
    ])
  if (manifest.schema_version !== 4) {
    throw new Error(`Unsupported atlas schema ${manifest.schema_version}; expected v4`)
  }
  return { papers, protocols, contexts, datasets, manifest }
}

export async function loadAtlasEvidence(): Promise<Evidence[]> {
  return json<Evidence[]>('evidence.json')
}

export async function loadAtlasReportingPipelines(): Promise<ReportingPipeline[]> {
  return json<ReportingPipeline[]>('reporting_pipelines.json')
}

export async function loadAtlasManifest(): Promise<Manifest> {
  const manifest = await json<Manifest>('manifest.json')
  if (manifest.schema_version !== 4) {
    throw new Error(`Unsupported atlas schema ${manifest.schema_version}; expected v4`)
  }
  return manifest
}

let cachedOntologyReference: Promise<OntologyReferenceData> | null = null

export function loadOntologyReference(): Promise<OntologyReferenceData> {
  if (!cachedOntologyReference) {
    cachedOntologyReference = json<OntologyReferenceData>('ontology_reference.json').catch((err) => {
      cachedOntologyReference = null
      throw err
    })
  }
  return cachedOntologyReference
}
