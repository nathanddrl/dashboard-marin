import { describe, expect, it } from 'vitest'
import { formatSeaLevel, seaLevelForKey } from '@/ui/sea-level-control'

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

describe('formatSeaLevel', () => {
  it('affiche des mètres à la française', () => {
    expect(formatSeaLevel(-4000).replace(/\s/g, ' ')).toBe('-4 000 m')
  })
})
