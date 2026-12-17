import '@/ui/sea-level-readout.css'
import type { AppState } from '@/shared/app-state'
import type { Disposable } from '@/shared/dispose'
import { element } from '@/ui/element'
import { displaySeaLevel } from '@/ui/format'
import { describeSeaLevel } from '@/ui/sea-level-note'

/**
 * Niveau et annotation sous la règle, sur mobile seulement : la fiche y est hors de l'écran.
 * Masquée aux lecteurs d'écran, qui ont déjà la valeur du curseur et l'annonce de la fiche.
 */
export function mountSeaLevelReadout(parent: HTMLElement, state: AppState): Disposable {
  const root = element('p', 'sea-level-readout')
  root.setAttribute('aria-hidden', 'true')
  parent.append(root)
  const off = state.seaLevel.subscribe((level) => {
    root.textContent = `${displaySeaLevel(level)} · ${describeSeaLevel(level)}`
  })
  return {
    dispose: () => {
      off()
      root.remove()
    },
  }
}
