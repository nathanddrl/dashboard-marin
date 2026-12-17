import { describe, expect, it } from 'vitest'
import { readDebugOptions } from '@/shared/debug-options'

describe('readDebugOptions', () => {
  it('lit et borne les réglages en dev', () => {
    expect(readDebugOptions('?webgl&light=0&exaggeration=999&segments=abc', true)).toEqual({
      forceWebGL: true,
      lightOffsetDeg: 0,
      exaggeration: 60,
    })
  })

  it('ignore tout sauf webgl hors dev', () => {
    expect(readDebugOptions('?webgl&light=0', false)).toEqual({ forceWebGL: true })
  })
})
