import type { Layer } from '@/layers/layer'
import { validateMeta } from '@/shared/layer-meta'

/** Registre des couches actives. Garantit l'unicité des ids et la libération groupée. */
export class LayerRegistry {
  private readonly layers = new Map<string, Layer>()

  register(layer: Layer): void {
    if (this.layers.has(layer.id)) throw new Error(`layer "${layer.id}" déjà enregistrée`)
    validateMeta(layer.meta)
    this.layers.set(layer.id, layer)
  }

  get(id: string): Layer | undefined {
    return this.layers.get(id)
  }

  list(): Layer[] {
    return [...this.layers.values()]
  }

  update(time: number, delta: number): void {
    for (const layer of this.layers.values()) layer.update(time, delta)
  }

  unregister(id: string): void {
    this.layers.get(id)?.dispose()
    this.layers.delete(id)
  }

  dispose(): void {
    for (const layer of this.layers.values()) layer.dispose()
    this.layers.clear()
  }
}
