import { clampSeaLevel } from '@/shared/sea-level'
import { Store } from '@/shared/store'

export type ReliefStatus = 'loading' | 'ready' | 'error'

/** Mention de source affichée par l'UI. `source` vient toujours de la meta de la couche. */
export interface Credit {
  readonly label: string
  readonly source: string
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
