import { describe, expect, it } from 'vitest'
import { DATA_NATURES } from '@/shared/layer-meta'
import { NATURE_LABELS } from '@/ui/nature-stamp'

describe('NATURE_LABELS', () => {
  it.each([
    ['measured', 'MESURÉ', 'mesurée'],
    ['modeled', 'MODÉLISÉ', 'modélisée'],
    ['predicted', 'PRÉDIT', 'prédite'],
  ] as const)('%s donne le tampon %s', (nature, stamp, text) => {
    expect(NATURE_LABELS[nature]).toEqual({ stamp, text })
  })

  it('couvre toutes les natures avec des libellés distincts', () => {
    const stamps = DATA_NATURES.map((nature) => NATURE_LABELS[nature].stamp)
    expect(new Set(stamps).size).toBe(DATA_NATURES.length)
  })
})
