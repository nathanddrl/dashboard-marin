import '@/ui/tape.css'
import { element } from '@/ui/element'

/** Bande de ruban adhésif, purement décorative. Sa place et son angle viennent du parent. */
export function createTape(className: string): HTMLElement {
  const tape = element('div', `tape ${className}`)
  tape.setAttribute('aria-hidden', 'true')
  return tape
}
