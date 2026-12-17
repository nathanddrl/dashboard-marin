import '@/ui/sea-level-note.css'
import type { AppState } from '@/shared/app-state'
import type { Disposable } from '@/shared/dispose'
import { element } from '@/ui/element'

/**
 * Ce que le carnet note selon le niveau de la mer. `from` est le niveau, en mètres, à partir
 * duquel la phrase est vraie. Seuils calés sur le rendu et sur la part du fond découverte dans
 * notre carte GEBCO (ADR 0005).
 */
export const SEA_LEVEL_NOTES = [
  { from: 0, text: 'tout est encore sous l’eau' },
  { from: -50, text: 'les plateaux continentaux affleurent' },
  { from: -2500, text: 'les dorsales sortent de l’eau' },
  { from: -6000, text: 'il ne reste que les fosses' },
  { from: -10475, text: 'même les fosses sont à sec' },
] as const

export function describeSeaLevel(level: number): string {
  let text: string = SEA_LEVEL_NOTES[0].text
  for (const note of SEA_LEVEL_NOTES) if (level <= note.from) text = note.text
  return text
}

/** Annotation manuscrite de la fiche, masquée aux lecteurs d'écran : voir l'annonce. */
export function mountSeaLevelNote(parent: HTMLElement, state: AppState): Disposable {
  const root = element('p', 'sea-level-note')
  root.setAttribute('aria-hidden', 'true')
  return mountPhrase(root, parent, state, (text) => text)
}

/**
 * La même annotation en texte normal, pour les lecteurs d'écran, annoncée quand la phrase change.
 * Posée près de la règle et non dans la fiche, qu'un volet fermé rendrait muette.
 */
export function mountSeaLevelAnnouncement(parent: HTMLElement, state: AppState): Disposable {
  const root = element('p', 'visually-hidden')
  root.setAttribute('role', 'status')
  return mountPhrase(root, parent, state, (text) => `À ce niveau, ${text}.`)
}

function mountPhrase(
  root: HTMLElement,
  parent: HTMLElement,
  state: AppState,
  phrase: (text: string) => string,
): Disposable {
  parent.append(root)
  const off = state.seaLevel.subscribe((level) => {
    const text = phrase(describeSeaLevel(level))
    if (root.textContent !== text) root.textContent = text
  })
  return {
    dispose: () => {
      off()
      root.remove()
    },
  }
}
