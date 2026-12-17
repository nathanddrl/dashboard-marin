import { describe, expect, it, vi } from 'vitest'
import { EventBus } from '@/shared/event-bus'

interface Events {
  ping: { n: number }
}

describe('EventBus', () => {
  it('délivre le payload aux abonnés', () => {
    const bus = new EventBus<Events>()
    const handler = vi.fn()
    bus.on('ping', handler)
    bus.emit('ping', { n: 1 })
    expect(handler).toHaveBeenCalledWith({ n: 1 })
  })

  it('se désabonne via la fonction retournée', () => {
    const bus = new EventBus<Events>()
    const handler = vi.fn()
    bus.on('ping', handler)()
    bus.emit('ping', { n: 1 })
    expect(handler).not.toHaveBeenCalled()
  })

  it('clear retire tous les abonnés', () => {
    const bus = new EventBus<Events>()
    const handler = vi.fn()
    bus.on('ping', handler)
    bus.clear()
    bus.emit('ping', { n: 1 })
    expect(handler).not.toHaveBeenCalled()
  })
})
