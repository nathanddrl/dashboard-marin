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

/**
 * Annotation manuscrite, doublée d'un texte normal pour les lecteurs d'écran, annoncé seulement
 * quand la phrase change.
 */
export function mountSeaLevelNote(parent: HTMLElement, state: AppState): Disposable {
  const root = element('div', 'sea-level-note')
  const hand = element('p', 'sea-level-note__hand')
  hand.setAttribute('aria-hidden', 'true')
  const plain = element('p', 'visually-hidden')
  plain.setAttribute('role', 'status')
  root.append(hand, plain)
  parent.append(root)

  const off = state.seaLevel.subscribe((level) => {
    const text = describeSeaLevel(level)
    if (hand.textContent === text) return
    hand.textContent = text
    plain.textContent = `À ce niveau, ${text}.`
  })
  return {
    dispose: () => {
      off()
      root.remove()
    },
  }
}
