import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGFormat,
} from 'three/webgpu'
import type { HeightMap } from '@/data/height-map'

/** Poids du canal rouge : altitude = rouge * COARSE_STEP + vert. */
export const COARSE_STEP = 16

/**
 * Altitudes en deux canaux 16 bits flottants, exactes au mètre et filtrables partout. Un seul
 * canal aurait des marches de 4 à 8 m en profondeur ; le float 32 bits n'est pas filtrable sur
 * tous les GPU. La somme étant linéaire, le filtrage et les mipmaps restent justes.
 */
export function createHeightTexture(map: HeightMap): DataTexture {
  // Table indexée par l'altitude décalée en non signé : évite 17 millions de conversions.
  const fine = Uint16Array.from({ length: COARSE_STEP }, (_, i) => DataUtils.toHalfFloat(i))
  const coarse = Uint16Array.from({ length: 4096 }, (_, i) => DataUtils.toHalfFloat(i - 2048))
  const data = new Uint16Array(map.heights.length * 2)
  for (let i = 0; i < map.heights.length; i += 1) {
    const height = map.heights[i] ?? 0
    data[i * 2] = coarse[(height >> 4) + 2048] ?? 0
    data[i * 2 + 1] = fine[height & 15] ?? 0
  }
  const texture = new DataTexture(data, map.width, map.height, RGFormat, HalfFloatType)
  texture.wrapS = RepeatWrapping
  texture.wrapT = ClampToEdgeWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}
