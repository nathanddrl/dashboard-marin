import { describe, expect, it } from 'vitest'
import { displaySeaLevel, formatSeaLevel } from '@/ui/format'

describe('format du niveau de la mer', () => {
  it('donne des mètres à la française', () => {
    expect(formatSeaLevel(-4000).replace(/\s/g, ' ')).toBe('-4 000 m')
  })

  it("n'affiche que des caractères présents dans les polices du carnet", () => {
    expect(displaySeaLevel(-11000)).toBe('\u221211\u00a0000\u00a0m')
    expect(displaySeaLevel(0)).toBe('0\u00a0m')
  })
})
