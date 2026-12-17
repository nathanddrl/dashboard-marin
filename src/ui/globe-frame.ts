import '@/ui/globe-frame.css'
import { element } from '@/ui/element'
import { createTape } from '@/ui/tape'

export interface GlobeFrame {
  readonly root: HTMLElement
  /** Conteneur du canvas, remis à `core/`. */
  readonly host: HTMLElement
}

/**
 * Globe découpé et collé dans le carnet. Papier et rubans sont des frères du conteneur du canvas,
 * et la découpe tient à la seule classe `globe__view--cutout` : on peut la retirer pour passer en
 * plein écran (ADR 0005).
 */
export function createGlobeFrame(): GlobeFrame {
  const root = element('section', 'globe')
  root.setAttribute('aria-label', 'Globe')
  const sheet = element('div', 'globe__sheet')
  sheet.setAttribute('aria-hidden', 'true')
  const host = element('div', 'globe__view globe__view--cutout')
  root.append(sheet, host, createTape('globe__tape-start'), createTape('globe__tape-end'))
  return { root, host }
}
