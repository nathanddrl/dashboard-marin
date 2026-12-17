import { describe, expect, it } from 'vitest'
import {
  clampSeaLevel,
  positionToSeaLevel,
  seaLevelToPosition,
  stepSeaLevel,
} from '@/shared/sea-level'

describe('clampSeaLevel', () => {
  it.each([
    [50, 0],
    [0, 0],
    [-0.2, 0],
    [-199.6, -200],
    [-11000, -11000],
    [-20000, -11000],
    [-Infinity, -11000],
    [NaN, 0],
  ])('%d donne %d', (input, expected) => {
    expect(clampSeaLevel(input)).toBe(expected)
  })
})

describe('course du curseur', () => {
  it('couvre exactement les bornes et borne les positions', () => {
    expect(positionToSeaLevel(0)).toBe(0)
    expect(positionToSeaLevel(1)).toBe(-11000)
    expect(positionToSeaLevel(-1)).toBe(0)
    expect(positionToSeaLevel(2)).toBe(-11000)
  })

  it('donne plus de 13 % de la course aux plateaux continentaux', () => {
    expect(seaLevelToPosition(-200)).toBeGreaterThan(0.13)
  })

  it.each([0, -10, -200, -4000, -11000])('fait un aller-retour sans perte pour %d m', (level) => {
    expect(positionToSeaLevel(seaLevelToPosition(level))).toBe(level)
  })
})

describe('stepSeaLevel', () => {
  it('avance de 10 m sur les plateaux et de 100 m au-delà', () => {
    expect(stepSeaLevel(0, -1)).toBe(-10)
    expect(stepSeaLevel(-200, -1)).toBe(-300)
    expect(stepSeaLevel(-300, 1)).toBe(-200)
    expect(stepSeaLevel(-200, 1)).toBe(-190)
  })

  it('avance de 1 000 m en grand pas et reste dans les bornes', () => {
    expect(stepSeaLevel(-4000, -1, true)).toBe(-5000)
    expect(stepSeaLevel(0, 1)).toBe(0)
    expect(stepSeaLevel(-10950, -1)).toBe(-11000)
  })
})
