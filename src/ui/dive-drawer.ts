import '@/ui/dive-drawer.css'
import type { AppState } from '@/shared/app-state'
import { element, type MountedElement } from '@/ui/element'
import { displaySeaLevel } from '@/ui/format'
import { describeSeaLevel } from '@/ui/sea-level-note'

export interface DiveDrawer extends MountedElement {
  /** Contenu replié : la fiche et la source y sont déposées. */
  readonly panel: HTMLElement
}

/**
 * Volet du bas de l'écran, sur mobile. Fermé, il montre le niveau et l'annotation. Ouvert, il
 * recouvre la règle et une partie du globe, sans faire défiler la page. Sans animation : le pliage
 * viendra avec le mouvement du carnet.
 */
export function mountDiveDrawer(parent: HTMLElement, state: AppState): DiveDrawer {
  const root = element('section', 'dive-drawer')
  root.setAttribute('aria-label', 'Volet de la fiche')
  const button = element('button', 'dive-drawer__toggle')
  button.type = 'button'
  button.setAttribute('aria-controls', 'dive-drawer-panel')
  const line = element('span', 'dive-drawer__line')
  button.append(element('span', 'dive-drawer__title', 'Fiche de plongée'), ' ', line)
  const panel = element('div', 'dive-drawer__panel')
  panel.id = 'dive-drawer-panel'
  root.append(button, panel)
  parent.append(root)

  const setOpen = (open: boolean): void => {
    button.setAttribute('aria-expanded', String(open))
    panel.hidden = !open
  }
  setOpen(false)
  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true')
  })
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || button.getAttribute('aria-expanded') !== 'true') return
    setOpen(false)
    button.focus()
  })
  // Le volet ouvert cache la règle : y revenir au clavier le referme.
  root.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget instanceof Node && !root.contains(relatedTarget)) setOpen(false)
  })

  const off = state.seaLevel.subscribe((level) => {
    line.textContent = `${displaySeaLevel(level)} · ${describeSeaLevel(level)}`
  })
  return {
    root,
    panel,
    dispose: () => {
      off()
      root.remove()
    },
  }
}
