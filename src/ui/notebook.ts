import '@/ui/notebook.css'
import type { AppState } from '@/shared/app-state'
import { DisposableStack, type Disposable } from '@/shared/dispose'
import { mountDepthRuler } from '@/ui/depth-ruler'
import { mountDiveLog } from '@/ui/dive-log'
import { followCompactLayout } from '@/ui/compact-layout'
import { element } from '@/ui/element'
import { createGlobeFrame } from '@/ui/globe-frame'
import { createMomentTabs } from '@/ui/moment-tabs'
import { createNotebookTitle } from '@/ui/notebook-header'
import { mountSeaLevelReadout } from '@/ui/sea-level-readout'
import { mountSourceNote } from '@/ui/source-note'
import { mountTouchHint } from '@/ui/touch-hint'

export interface Notebook extends Disposable {
  /** Conteneur du canvas, à remettre à `core/`. */
  readonly globeHost: HTMLElement
}

/** Compose l'écran d'accueil : header, globe et colonne du carnet. */
export function mountNotebook(parent: HTMLElement, state: AppState): Notebook {
  const stack = new DisposableStack()
  const root = element('div', 'notebook')
  const header = element('header', 'notebook__header')
  header.append(createNotebookTitle(), createMomentTabs())

  const main = element('main', 'notebook__main')
  const globe = createGlobeFrame()
  stack.add(mountTouchHint(globe.root, globe.host))
  const column = element('div', 'notebook__column')
  const log = stack.add(mountDiveLog(column, state))
  const controls = element('div', 'notebook__controls')
  stack.add(mountDepthRuler(controls, state))
  stack.add(mountSeaLevelReadout(controls, state))
  column.append(controls)
  stack.add(mountSourceNote(column, state))
  // La fiche change de place dans le DOM, jamais par `order` : l'ordre lu reste l'ordre vu.
  // La règle ne bouge pas, pour ne pas perdre le focus.
  stack.add(
    followCompactLayout((compact) => {
      if (compact) controls.after(log.root)
      else column.prepend(log.root)
    }),
  )
  main.append(globe.root, column)
  root.append(header, main)
  parent.append(root)

  return {
    globeHost: globe.host,
    dispose: () => {
      stack.dispose()
      root.remove()
    },
  }
}
