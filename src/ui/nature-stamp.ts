import '@/ui/nature-stamp.css'
import type { DataNature, LayerMeta } from '@/shared/layer-meta'
import { element } from '@/ui/element'

/** Nature de la donnée : mot du tampon et équivalent dans une phrase. */
export const NATURE_LABELS: Record<DataNature, { readonly stamp: string; readonly text: string }> =
  {
    measured: { stamp: 'MESURÉ', text: 'mesurée' },
    modeled: { stamp: 'MODÉLISÉ', text: 'modélisée' },
    predicted: { stamp: 'PRÉDIT', text: 'prédite' },
  }

/** Tampon de nature et de source. L'encre est décorative, le texte à côté porte l'information. */
export function createNatureStamp(meta: Pick<LayerMeta, 'nature' | 'source'>): HTMLElement {
  const { stamp, text } = NATURE_LABELS[meta.nature]
  const root = element('div', 'nature-stamp')
  const ink = element('div', 'nature-stamp__ink')
  ink.setAttribute('aria-hidden', 'true')
  ink.append(
    element('span', 'nature-stamp__nature', stamp),
    element('span', 'nature-stamp__source', meta.source),
  )
  root.append(ink, element('p', 'visually-hidden', `Nature de la donnée : ${text}`))
  return root
}
