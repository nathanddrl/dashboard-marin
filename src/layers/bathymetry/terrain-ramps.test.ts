import { Color } from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { LAND_RAMP, SEABED_RAMP, WATER_RAMP, type Ramp } from '@/layers/bathymetry/terrain-ramps'

/** Luminance relative WCAG. `Color` stocke déjà des valeurs linéaires. */
function luminance(hex: string): number {
  const { r, g, b } = new Color(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe('teintes du globe', () => {
  it.each<[string, Ramp]>([
    ['terres', LAND_RAMP],
    ['fond découvert', SEABED_RAMP],
    ['eau', WATER_RAMP],
  ])('ordonne les bornes : %s', (_, ramp) => {
    expect(ramp.from).toBeLessThan(ramp.to)
  })

  it('éclaircit les terres et le fond découvert avec l’altitude', () => {
    expect(luminance(LAND_RAMP.high)).toBeGreaterThan(luminance(LAND_RAMP.low))
    expect(luminance(SEABED_RAMP.high)).toBeGreaterThan(luminance(SEABED_RAMP.low))
  })

  it('assombrit l’eau avec la profondeur', () => {
    expect(luminance(WATER_RAMP.high)).toBeLessThan(luminance(WATER_RAMP.low))
  })
})
