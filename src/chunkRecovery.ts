const CHUNK_RELOAD_KEY = 'atlas-chunk-reload-at'
const CHUNK_RELOAD_WINDOW_MS = 30_000

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError/i.test(
    message,
  )
}

export function reloadOnceForStaleChunk(): boolean {
  const now = Date.now()
  try {
    const previous = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? '0')
    if (Number.isFinite(previous) && now - previous < CHUNK_RELOAD_WINDOW_MS) {
      return false
    }
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now))
  } catch {
    return false
  }
  window.location.reload()
  return true
}
