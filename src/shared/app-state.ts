import type { LayerMeta } from '@/shared/layer-meta'
import { clampSeaLevel } from '@/shared/sea-level'
import { Store } from '@/shared/store'

export type ReliefStatus = 'loading' | 'ready' | 'error'

/** Donnée affichée à l'écran. L'UI lit source, nature et part mesurée dans `meta`, jamais en dur. */
export interface Credit {
  readonly label: string
  readonly meta: LayerMeta
}

/** État partagé entre le rendu et l'UI. */
export interface AppState {
  readonly seaLevel: Store<number>
  readonly reliefStatus: Store<ReliefStatus>
  readonly credits: Store<readonly Credit[]>
}

export function createAppState(): AppState {
  return {
    seaLevel: new Store(0, clampSeaLevel),
    reliefStatus: new Store<ReliefStatus>('loading'),
    credits: new Store<readonly Credit[]>([]),
  }
}
