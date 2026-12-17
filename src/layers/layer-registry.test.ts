import { describe, expect, it } from 'vitest'
import type { Layer } from '@/layers/layer'
import { LayerRegistry } from '@/layers/layer-registry'

function fakeLayer(id: string, meta: Layer['meta'] = validMeta()): Layer & { disposed: number } {
  return {
    id,
    meta,
    disposed: 0,
    load: () => Promise.resolve(),
    attach: () => undefined,
    update: () => undefined,
    setVisible: () => undefined,
    dispose() {
      this.disposed += 1
    },
  }
}

function validMeta(): Layer['meta'] {
  return {
    source: 'test',
    license: 'CC0',
    attribution: 'test',
    updatedAt: '2026-01-01',
    nature: 'modeled',
  }
}

describe('LayerRegistry', () => {
  it('enregistre et retrouve une couche', () => {
    const registry = new LayerRegistry()
    const layer = fakeLayer('a')
    registry.register(layer)
    expect(registry.get('a')).toBe(layer)
    expect(registry.list()).toEqual([layer])
  })

  it('refuse un id déjà pris', () => {
    const registry = new LayerRegistry()
    registry.register(fakeLayer('a'))
    expect(() => {
      registry.register(fakeLayer('a'))
    }).toThrow('déjà enregistrée')
  })

  it("refuse une meta invalide à l'exécution", () => {
    const registry = new LayerRegistry()
    const broken = fakeLayer('a', { ...validMeta(), source: '' })
    expect(() => {
      registry.register(broken)
    }).toThrow('meta.source')
  })

  it('propage update à toutes les couches', () => {
    const registry = new LayerRegistry()
    const calls: string[] = []
    for (const id of ['a', 'b']) {
      registry.register({ ...fakeLayer(id), update: () => calls.push(id) })
    }
    registry.update(1, 0.016)
    expect(calls).toEqual(['a', 'b'])
  })

  it('libère une couche retirée et toutes les couches à dispose', () => {
    const registry = new LayerRegistry()
    const a = fakeLayer('a')
    const b = fakeLayer('b')
    registry.register(a)
    registry.register(b)
    registry.unregister('a')
    expect(a.disposed).toBe(1)
    expect(registry.get('a')).toBeUndefined()
    registry.dispose()
    expect(b.disposed).toBe(1)
    expect(registry.list()).toEqual([])
  })
})
