import { describe, expect, it } from 'vitest'
import info from '@/data/bathymetry/gebco-2026-4096x2048.json'
import { describeSeaLevel, SEA_LEVEL_NOTES } from '@/ui/sea-level-note'

describe('describeSeaLevel', () => {
  it.each([
    [0, 'tout est encore sous l’eau'],
    [-49, 'tout est encore sous l’eau'],
    [-50, 'les plateaux continentaux affleurent'],
    [-200, 'les plateaux continentaux affleurent'],
    [-2499, 'les plateaux continentaux affleurent'],
    [-2500, 'les dorsales sortent de l’eau'],
    [-4000, 'les dorsales sortent de l’eau'],
    [-5999, 'les dorsales sortent de l’eau'],
    [-6000, 'il ne reste que les fosses'],
    [-10474, 'il ne reste que les fosses'],
    [-10475, 'même les fosses sont à sec'],
    [-11000, 'même les fosses sont à sec'],
  ])('à %d m : %s', (level, text) => {
    expect(describeSeaLevel(level)).toBe(text)
  })

  it('ne dit les fosses à sec qu’au point le plus bas des données', () => {
    expect(SEA_LEVEL_NOTES.at(-1)?.from).toBe(info.min)
  })
})
