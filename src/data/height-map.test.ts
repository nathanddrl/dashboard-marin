import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import info from '@/data/bathymetry/gebco-2026-4096x2048.json'
import { decodeHeights, readHeightMap } from '@/data/height-map'

describe('decodeHeights', () => {
  it('inverse plans, zigzag et deltas, ligne par ligne', () => {
    // Deltas [-3, +5] puis [+300, -301], soit en zigzag [5, 10] puis [600, 601].
    const planes = new Uint8Array([5, 10, 600 & 255, 601 & 255, 0, 0, 600 >> 8, 601 >> 8])
    const heights = decodeHeights(planes, { width: 2, height: 2 })
    expect([...heights]).toEqual([-3, 2, 300, -1])
  })

  it('refuse une taille incohérente', () => {
    expect(() => decodeHeights(new Uint8Array(3), { width: 2, height: 2 })).toThrow('8 requis')
  })
})

describe('asset GEBCO 2026', () => {
  it('se décode sans perte et place les lieux connus', async () => {
    const file = new URL('./bathymetry/gebco-2026-4096x2048.bin', import.meta.url)
    const map = await readHeightMap(new Blob([readFileSync(file)]).stream(), info)
    const at = (lat: number, lon: number): number => {
      const row = Math.floor(((lat + 90) / 180) * map.height)
      const column = Math.floor(((lon + 180) / 360) * map.width)
      return map.heights[row * map.width + column] ?? NaN
    }
    expect(createHash('sha256').update(map.heights).digest('hex')).toBe(info.heightsSha256)
    expect(at(11.37, 142.6)).toBeLessThan(-10000) // fosse des Mariannes
    expect(at(27.99, 86.92)).toBeGreaterThan(6000) // Everest
  })
})
