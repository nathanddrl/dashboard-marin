import { describe, expect, it } from 'vitest'
import { DisposableStack } from '@/shared/dispose'

describe('DisposableStack', () => {
  it("libère dans l'ordre inverse de l'ajout", () => {
    const order: number[] = []
    const stack = new DisposableStack()
    stack.add({ dispose: () => order.push(1) })
    stack.add({ dispose: () => order.push(2) })
    stack.dispose()
    expect(order).toEqual([2, 1])
  })

  it('est idempotent', () => {
    let count = 0
    const stack = new DisposableStack()
    stack.add({ dispose: () => count++ })
    stack.dispose()
    stack.dispose()
    expect(count).toBe(1)
  })
})
