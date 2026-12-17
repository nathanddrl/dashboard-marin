import '@/ui/moment-tabs.css'
import { element } from '@/ui/element'

interface MomentTab {
  readonly number: number
  readonly label: string
  readonly state: 'current' | 'soon'
}

/** Les trois moments du projet. Seul le premier existe. */
export const MOMENT_TABS: readonly MomentTab[] = [
  { number: 1, label: 'Vider l’océan', state: 'current' },
  { number: 2, label: 'Planète vivante', state: 'soon' },
  { number: 3, label: 'Plongée', state: 'soon' },
]

/**
 * Onglets des moments. Ceux à venir restent atteignables au clavier (`aria-disabled` plutôt que
 * `disabled`) pour que « bientôt » soit lu.
 */
export function createMomentTabs(): HTMLElement {
  const nav = element('nav', 'moments')
  nav.setAttribute('aria-label', 'Moments')
  for (const { number, label, state } of MOMENT_TABS) {
    const button = element('button', 'moments__tab')
    button.type = 'button'
    const text = element('span', 'moments__label')
    text.append(element('span', 'moments__number', `${String(number)}\u00a0·\u00a0`), label)
    button.append(text)
    if (state === 'current') {
      button.setAttribute('aria-current', 'step')
    } else {
      button.setAttribute('aria-disabled', 'true')
      button.append(' ', element('span', 'moments__soon', 'bientôt'))
    }
    nav.append(button)
  }
  return nav
}
