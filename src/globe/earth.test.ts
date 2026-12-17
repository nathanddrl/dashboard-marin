import { describe, expect, it } from 'vitest'
import { clampExaggeration, DEFAULT_EXAGGERATION, reliefScale } from '@/globe/earth'

describe('reliefScale', () => {
  it("convertit les mètres en rayons terrestres à l'échelle réelle", () => {
    expect(6_371_000 * reliefScale(1)).toBeCloseTo(1, 10)
    expect(-11000 * reliefScale(1)).toBeCloseTo(-0.001727, 6)
  })

  it("est proportionnelle à l'exagération", () => {
    expect(reliefScale(20)).toBeCloseTo(20 * reliefScale(1), 12)
  })
})

describe('clampExaggeration', () => {
  it.each([
    [0, 1],
    [-5, 1],
    [20, 20],
    [500, 60],
    [NaN, DEFAULT_EXAGGERATION],
  ])('%d donne %d', (input, expected) => {
    expect(clampExaggeration(input)).toBe(expected)
  })
})
