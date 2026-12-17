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

/** Tampon de nature et de source, décoratif : la fiche écrit la même chose en clair. */
export function createNatureStamp(meta: Pick<LayerMeta, 'nature' | 'source'>): HTMLElement {
  const root = element('div', 'nature-stamp')
  root.setAttribute('aria-hidden', 'true')
  root.append(
    element('span', 'nature-stamp__nature', NATURE_LABELS[meta.nature].stamp),
    element('span', 'nature-stamp__source', meta.source),
  )
  return root
}
