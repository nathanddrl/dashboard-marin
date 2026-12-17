import type { Scene } from 'three/webgpu'
import type { LayerMeta } from '@/layers/layer-meta'

/**
 * Contrat unique d'une couche de données. Ajouter une couche ne modifie jamais le cœur.
 * Cycle de vie : load -> attach -> update* -> dispose. dispose() doit être idempotent
 * et libérer toute ressource GPU allouée.
 */
export interface Layer {
  readonly id: string
  readonly meta: LayerMeta
  load(): Promise<void>
  attach(scene: Scene): void
  update(time: number, delta: number): void
  setVisible(visible: boolean): void
  dispose(): void
}
