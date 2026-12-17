import { describe, expect, it } from 'vitest'
import { COVERED_RADIUS, framingFov } from '@/core/framing'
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
