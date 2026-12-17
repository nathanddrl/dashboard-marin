import { describe, expect, it, vi } from 'vitest'
import { Store } from '@/shared/store'

describe('Store', () => {
  it("donne la valeur courante à l'abonnement puis chaque changement", () => {
    const store = new Store(1)
    store.set(2)
    const listener = vi.fn()
    store.subscribe(listener)
    store.set(3)
    expect(listener.mock.calls).toEqual([[2], [3]])
  })

  it('ne notifie pas une valeur inchangée, même après normalisation', () => {
    const store = new Store(0, (value) => Math.min(value, 10))
    store.set(10)
    const listener = vi.fn()
    store.subscribe(listener)
    store.set(50)
    expect(store.get()).toBe(10)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('se désabonne via la fonction retournée', () => {
    const store = new Store(0)
    const listener = vi.fn()
    store.subscribe(listener)()
    store.set(1)
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
