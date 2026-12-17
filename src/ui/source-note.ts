import '@/ui/source-note.css'
import type { AppState, Credit } from '@/shared/app-state'
import { element, type MountedElement } from '@/ui/element'
import { NATURE_LABELS } from '@/ui/nature-stamp'

function describe({ label, meta }: Credit): string {
  const head = `${label} : ${meta.source}, donnée ${NATURE_LABELS[meta.nature].text}.`
  return meta.note === undefined ? head : `${head} ${meta.note}`
}

/** Mention des sources affichées, avec la nuance que chaque couche déclare. */
export function mountSourceNote(parent: HTMLElement, state: AppState): MountedElement {
  const root = element('div', 'source-note')
  parent.append(root)
  const off = state.credits.subscribe((credits) => {
    root.replaceChildren(
      ...credits.map((credit) => element('p', 'source-note__line', describe(credit))),
    )
  })
  return {
    root,
    dispose: () => {
      off()
      root.remove()
    },
  }
}
