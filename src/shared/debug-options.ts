/** Réglages de mise au point lus dans l'URL : `?webgl&light=0&exaggeration=40&segments=512`. */
export interface DebugOptions {
  readonly forceWebGL: boolean
  readonly lightOffsetDeg?: number
  readonly exaggeration?: number
  readonly segments?: number
}

function readNumber(params: URLSearchParams, name: string, min: number, max: number) {
  const raw = params.get(name)
  if (raw === null || raw.trim() === '') return undefined
  const value = Number(raw)
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : undefined
}

/** `?webgl` vaut partout ; les autres réglages seulement en dev. */
export function readDebugOptions(search: string, dev: boolean): DebugOptions {
  const params = new URLSearchParams(search)
  const forceWebGL = params.has('webgl')
  if (!dev) return { forceWebGL }
  const lightOffsetDeg = readNumber(params, 'light', 0, 85)
  const exaggeration = readNumber(params, 'exaggeration', 1, 60)
  const segments = readNumber(params, 'segments', 8, 2048)
  return {
    forceWebGL,
    ...(lightOffsetDeg !== undefined && { lightOffsetDeg }),
    ...(exaggeration !== undefined && { exaggeration }),
    ...(segments !== undefined && { segments }),
  }
}
