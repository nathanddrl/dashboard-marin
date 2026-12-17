import binUrl from '@/data/bathymetry/gebco-2026-4096x2048.bin?url'
import info from '@/data/bathymetry/gebco-2026-4096x2048.json'
import { readHeightMap, type HeightMap } from '@/data/height-map'

/** Charge la carte d'altitude GEBCO 2026 (voir le README voisin pour sa provenance). */
export async function loadGebco(signal?: AbortSignal): Promise<HeightMap> {
  const response = await fetch(binUrl, signal ? { signal } : {})
  if (!response.ok || !response.body) {
    throw new Error(`carte GEBCO: réponse ${String(response.status)}`)
  }
  return readHeightMap(response.body, info)
}
