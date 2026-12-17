/** Carte d'altitude équirectangulaire : lignes du sud au nord, colonnes depuis -180°. */
export interface HeightMap {
  readonly width: number
  readonly height: number
  /** Altitudes en mètres par rapport au niveau moyen de la mer. */
  readonly heights: Int16Array
}

export interface HeightMapInfo {
  readonly width: number
  readonly height: number
}

/**
 * Inverse l'encodage de `pipeline/build_bathymetry.py` : plans d'octets (faibles puis forts),
 * zigzag, différence avec le voisin de gauche.
 */
export function decodeHeights(planes: Uint8Array, info: HeightMapInfo): Int16Array {
  const { width, height } = info
  const count = width * height
  if (planes.length !== count * 2) {
    throw new Error(
      `carte d'altitude: ${String(planes.length)} octets, ${String(count * 2)} requis`,
    )
  }
  const heights = new Int16Array(count)
  let index = 0
  for (let row = 0; row < height; row += 1) {
    let value = 0
    for (let column = 0; column < width; column += 1) {
      const zigzag = (planes[index] ?? 0) | ((planes[index + count] ?? 0) << 8)
      value += (zigzag >>> 1) ^ -(zigzag & 1)
      heights[index] = value
      index += 1
    }
  }
  return heights
}

/** Décompresse (zlib) puis décode une carte d'altitude. */
export async function readHeightMap(
  compressed: ReadableStream<Uint8Array<ArrayBuffer>>,
  info: HeightMapInfo,
): Promise<HeightMap> {
  const inflated = compressed.pipeThrough(new DecompressionStream('deflate'))
  const planes = new Uint8Array(await new Response(inflated).arrayBuffer())
  return { width: info.width, height: info.height, heights: decodeHeights(planes, info) }
}
