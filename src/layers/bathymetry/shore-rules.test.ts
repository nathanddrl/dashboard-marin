import { describe, expect, it } from 'vitest'
import {
  COAST_CROSSINGS,
  PROBES,
  RING_RADII_PX,
  ringOffsets,
  SHORE_EDGES,
} from '@/layers/bathymetry/shore-rules'

/** Passages terre-eau sur le cercle de rayon donné, pour une carte où `isWet` dit où est l'eau. */
function crossings(isWet: (x: number, y: number) => boolean, radius: number): number {
  const wet = ringOffsets().map(([x, y]) => isWet(x * radius, y * radius))
  return wet.filter((value, i) => value !== wet[(i + 1) % wet.length]).length
}

/** Le trait est-il entièrement gardé, ou entièrement effacé, pour ce nombre de passages ? */
const isKept = (n: number) => n >= COAST_CROSSINGS.appear[1] && n <= COAST_CROSSINGS.vanish[0]
const isErased = (n: number) => n <= COAST_CROSSINGS.appear[0] || n >= COAST_CROSSINGS.vanish[1]

describe('trait de rivage', () => {
  it('naît au passage du niveau et pas ailleurs', () => {
    const weight = (wetProbes: number) => {
      const c = wetProbes / PROBES.length
      return 4 * c * (1 - c)
    }
    expect(weight(0)).toBeLessThan(SHORE_EDGES[0])
    expect(weight(PROBES.length)).toBeLessThan(SHORE_EDGES[0])
    expect(weight(2)).toBeGreaterThan(SHORE_EDGES[1])
    expect(weight(3)).toBeGreaterThan(SHORE_EDGES[1])
  })

  it.each(RING_RADII_PX)('garde une côte franche, droite ou courbe (cercle de %i px)', (radius) => {
    expect(isKept(crossings((x) => x > 0.1, radius))).toBe(true)
    expect(isKept(crossings((x, y) => Math.hypot(x + 60, y) > 60, radius))).toBe(true)
  })

  it('efface un îlot plus petit que le cercle', () => {
    const islet = (x: number, y: number) => Math.hypot(x + 2, y) > 2
    expect(RING_RADII_PX.some((radius) => isErased(crossings(islet, radius)))).toBe(true)
  })

  it('efface un relief rayé', () => {
    const stripes = (_: number, y: number) => Math.sin((y * 2 * Math.PI) / 9 + 0.3) > 0
    expect(RING_RADII_PX.some((radius) => isErased(crossings(stripes, radius)))).toBe(true)
  })
})
