import { describe, expect, it } from 'vitest'
import { COVERED_RADIUS, framingFov, rotateSpeedFor, touchSpeeds } from '@/core/framing'
import info from '@/data/bathymetry/gebco-2026-4096x2048.json'
import { DEFAULT_EXAGGERATION, reliefScale } from '@/globe/earth'

describe('cadrage du globe', () => {
  it('donne le cône tangent à la sphère', () => {
    expect(framingFov(2, 1)).toBeCloseTo(60)
  })

  it('se resserre quand la caméra recule', () => {
    expect(framingFov(4, 1)).toBeLessThan(framingFov(3, 1))
  })

  it('reste plein au point le plus bas des données, mer vidée', () => {
    const lowest = 1 + info.min * reliefScale(DEFAULT_EXAGGERATION)
    expect(COVERED_RADIUS).toBeLessThanOrEqual(lowest + 0.0005)
  })
})

describe('rotateSpeedFor', () => {
  it('garde la vitesse de départ au cadrage de départ', () => {
    expect(rotateSpeedFor(3.2, 3.2)).toBe(1)
  })

  it('ralentit comme la hauteur au-dessus de la surface', () => {
    expect(rotateSpeedFor(2, 3)).toBeCloseTo(0.5)
    expect(rotateSpeedFor(1.5, 3)).toBeCloseTo(0.25)
  })
})

describe('touchSpeeds', () => {
  const FOV = 34.5
  const CANVAS = 330

  it.each([3.25, 2, 1.5])('garde la surface sous le doigt à la distance %f', (distance) => {
    const drag = 20
    // OrbitControls : 2 pi par hauteur de canvas. Puis projection d'un point proche du centre.
    const angle = ((2 * Math.PI * drag) / CANVAS) * touchSpeeds(distance, FOV).rotate
    const view = Math.tan((FOV * Math.PI) / 360)
    const x = Math.sin(angle) / ((distance - Math.cos(angle)) * view)
    expect((x * CANVAS) / 2).toBeCloseTo(drag, 0)
  })

  it.each([3.25, 2, 1.6])(
    'grossit le globe autant que les doigts s’écartent, depuis %f',
    (from) => {
      const spread = 1.05
      const to = from * spread ** -touchSpeeds(from, FOV).zoom
      expect((from - 1) / (to - 1)).toBeCloseTo(spread, 1)
    },
  )
})
