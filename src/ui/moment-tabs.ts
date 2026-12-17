import '@/ui/moment-tabs.css'
import { element } from '@/ui/element'

interface MomentTab {
  readonly label: string
  readonly state: 'current' | 'soon'
}

/** Les trois moments du projet. Seul le premier existe. */
export const MOMENT_TABS: readonly MomentTab[] = [
  { label: '1\u00a0·\u00a0Vider l’océan', state: 'current' },
  { label: '2\u00a0·\u00a0Planète vivante', state: 'soon' },
  { label: '3\u00a0·\u00a0Plongée', state: 'soon' },
]

/**
 * Onglets des moments. Ceux à venir restent atteignables au clavier (`aria-disabled` plutôt que
 * `disabled`) pour que « bientôt » soit lu.
 */
export function createMomentTabs(): HTMLElement {
  const nav = element('nav', 'moments')
  nav.setAttribute('aria-label', 'Moments')
  for (const { label, state } of MOMENT_TABS) {
    const button = element('button', 'moments__tab')
    button.type = 'button'
    button.append(element('span', 'moments__label', label))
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
