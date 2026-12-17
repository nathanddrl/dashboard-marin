import '@/ui/dive-log.css'
import type { AppState } from '@/shared/app-state'
import type { Disposable } from '@/shared/dispose'
import { element } from '@/ui/element'
import { displaySeaLevel } from '@/ui/format'
import { createNatureStamp, NATURE_LABELS } from '@/ui/nature-stamp'
import { mountSeaLevelNote } from '@/ui/sea-level-note'

const percent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 })

/**
 * Fiche de plongée. Source, part mesurée et nature viennent de la meta de la couche ; ces lignes
 * restent vides tant qu'elle n'est pas chargée. Sur mobile la fiche est déplacée par `order` :
 * elle ne doit contenir aucun élément focusable (ADR 0005).
 */
export function mountDiveLog(parent: HTMLElement, state: AppState): Disposable {
  const root = element('section', 'dive-log')
  root.setAttribute('aria-label', 'Fiche de plongée')
  const level = element('p', 'dive-log__line')
  const source = element('p', 'dive-log__line')
  const nature = element('p', 'dive-log__line')
  const measured = element('p', 'dive-log__line')
  const stamp = element('div', 'dive-log__stamp')
  root.append(
    element('h2', 'dive-log__line dive-log__title', 'Plongée n° 001'),
    element('p', 'dive-log__line', 'Site : océan mondial'),
    level,
    source,
    nature,
    measured,
  )
  const note = mountSeaLevelNote(root, state)
  root.append(stamp)
  parent.append(root)

  const unsubscribe = [
    state.seaLevel.subscribe((value) => {
      level.textContent = `Niveau de la mer : ${displaySeaLevel(value)}`
    }),
    state.credits.subscribe(([credit]) => {
      const share = credit?.meta.measuredShare
      source.textContent = credit ? `Source : ${credit.meta.source}` : ''
      nature.textContent = credit ? `Nature : donnée ${NATURE_LABELS[credit.meta.nature].text}` : ''
      measured.textContent =
        share === undefined ? '' : `Mesuré : environ ${percent.format(share)} du fond`
      stamp.replaceChildren(...(credit ? [createNatureStamp(credit.meta)] : []))
    }),
  ]
  return {
    dispose: () => {
      for (const off of unsubscribe) off()
      note.dispose()
      root.remove()
    },
  }
}
