import { Color } from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { LAND_RAMP, SEABED_RAMP, WATER_RAMP, type Ramp } from '@/layers/bathymetry/terrain-ramps'
import { GLOBE_COLORS } from '@/shared/theme/tokens'

/** Luminance relative WCAG. `Color` stocke déjà des valeurs linéaires. */
function luminance(hex: string): number {
  const { r, g, b } = new Color(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

function distance(a: string, b: string): number {
  const from = new Color(a).getHSL({ h: 0, s: 0, l: 0 })
  const to = new Color(b).getHSL({ h: 0, s: 0, l: 0 })
  return Math.abs(from.h - to.h)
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

  it('sépare les terres du fond découvert par la teinte, au niveau 0', () => {
    expect(distance(LAND_RAMP.low, SEABED_RAMP.high)).toBeGreaterThan(0.2)
  })

  it('garde le fond découvert, même le plus sombre, bien plus clair que l’eau', () => {
    expect(contrast(SEABED_RAMP.low, WATER_RAMP.low)).toBeGreaterThan(2)
  })

  it('détache le trait de rivage de l’eau profonde', () => {
    expect(contrast(GLOBE_COLORS.shoreline, WATER_RAMP.high)).toBeGreaterThan(3)
  })
})
