import { describe, expect, it } from 'vitest'
import { COVERED_RADIUS, framingFov, rotateSpeedFor } from '@/core/framing'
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
