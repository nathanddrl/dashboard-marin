import { describe, expect, it } from 'vitest'
import { nextHintState } from '@/ui/touch-hint'

describe('nextHintState', () => {
  it('attend un vrai geste à un doigt', () => {
    expect(nextHintState('waiting', 1, 3)).toBe('waiting')
    expect(nextHintState('waiting', 1, 10)).toBe('shown')
  })

  it('ne revient jamais une fois passée', () => {
    expect(nextHintState('done', 1, 200)).toBe('done')
    expect(nextHintState('shown', 1, 200)).toBe('shown')
  })

  it('se tait dès que deux doigts ont servi', () => {
    expect(nextHintState('waiting', 2, 0)).toBe('done')
    expect(nextHintState('shown', 2, 50)).toBe('done')
  })
})
