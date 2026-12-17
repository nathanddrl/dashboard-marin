import { describe, expect, it } from 'vitest'
import { positionToSeaLevel } from '@/shared/sea-level'
import { RULER_MARKS, rulerTicks, seaLevelForKey } from '@/ui/depth-ruler'

describe('seaLevelForKey', () => {
  it('fait descendre la mer vers la droite et vers le bas', () => {
    expect(seaLevelForKey('ArrowRight', 0)).toBe(-10)
    expect(seaLevelForKey('ArrowDown', -1000)).toBe(-1100)
    expect(seaLevelForKey('ArrowUp', -1000)).toBe(-900)
    expect(seaLevelForKey('PageDown', -1000)).toBe(-2000)
  })

  it('va aux bornes et laisse passer les autres touches', () => {
    expect(seaLevelForKey('Home', -1000)).toBe(0)
    expect(seaLevelForKey('End', -1000)).toBe(-11000)
    expect(seaLevelForKey('Tab', -1000)).toBeUndefined()
  })
})

describe('rulerTicks', () => {
  const at = (level: number) => rulerTicks().find((tick) => tick.level === level)

  it('place les repères selon la course quadratique', () => {
    expect(RULER_MARKS).toEqual([0, -200, -4000, -11000])
    expect(at(0)?.position).toBeCloseTo(0)
    expect(at(-200)?.position).toBeCloseTo(0.135, 3)
    expect(at(-4000)?.position).toBeCloseTo(0.603, 3)
    expect(at(-11000)?.position).toBe(1)
    for (const level of RULER_MARKS) expect(at(level)?.kind).toBe('mark')
  })

  it('met chaque graduation là où le curseur donne ce niveau', () => {
    for (const { level, position } of rulerTicks()) expect(positionToSeaLevel(position)).toBe(level)
  })

  it('gradue les milliers et resserre près de la surface', () => {
    expect(at(-7000)?.kind).toBe('major')
    expect(at(-300)?.kind).toBe('minor')
    expect(at(-1500)?.kind).toBe('minor')
    expect(at(-1100)).toBeUndefined()
  })
})
