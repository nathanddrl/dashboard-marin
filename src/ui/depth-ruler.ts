import '@/ui/depth-ruler.css'
import type { AppState, ReliefStatus } from '@/shared/app-state'
import type { Disposable } from '@/shared/dispose'
import {
  positionToSeaLevel,
  SEA_LEVEL_MAX,
  SEA_LEVEL_MIN,
  seaLevelToPosition,
  stepSeaLevel,
} from '@/shared/sea-level'
import { element } from '@/ui/element'
import { displaySeaLevel, formatSeaLevel } from '@/ui/format'

const SLIDER_STEPS = 1000

/** Repères chiffrés de la règle. */
export const RULER_MARKS = [SEA_LEVEL_MAX, -200, -4000, SEA_LEVEL_MIN]

const STATUS_TEXT: Record<ReliefStatus, string> = {
  loading: 'Chargement du relief…',
  ready: '',
  error: 'Le relief n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.',
}

export interface RulerTick {
  readonly level: number
  readonly kind: 'mark' | 'major' | 'minor'
  /** Place sur la règle, de 0 à 1, selon la course du curseur. */
  readonly position: number
}

/**
 * Graduations à leur vraie profondeur : tous les 100 m jusqu'à -1 000 m, puis tous les 500 m.
 * Elles se resserrent donc comme la course quadratique du curseur.
 */
export function rulerTicks(): RulerTick[] {
  const ticks: RulerTick[] = []
  for (let level = SEA_LEVEL_MAX; level >= SEA_LEVEL_MIN; level -= level > -1000 ? 100 : 500) {
    const kind = RULER_MARKS.includes(level) ? 'mark' : level % 1000 === 0 ? 'major' : 'minor'
    ticks.push({ level, kind, position: seaLevelToPosition(level) })
  }
  return ticks
}

/**
 * Niveau demandé par une touche, ou `undefined` si elle ne concerne pas le curseur.
 * Vers la droite ou vers le bas, la mer descend.
 */
export function seaLevelForKey(key: string, level: number): number | undefined {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return stepSeaLevel(level, -1)
    case 'ArrowLeft':
    case 'ArrowUp':
      return stepSeaLevel(level, 1)
    case 'PageDown':
      return stepSeaLevel(level, -1, true)
    case 'PageUp':
      return stepSeaLevel(level, 1, true)
    case 'Home':
      return SEA_LEVEL_MAX
    case 'End':
      return SEA_LEVEL_MIN
    default:
      return undefined
  }
}

/** Règle de profondeur : le curseur du niveau de la mer. N'écrit et ne lit que l'état partagé. */
export function mountDepthRuler(parent: HTMLElement, state: AppState): Disposable {
  const root = element('section', 'depth-ruler')
  const title = element('h2', 'depth-ruler__title', 'Vider l’océan')

  const head = element('div', 'depth-ruler__head')
  const label = element('label', 'depth-ruler__label', 'Niveau de la mer')
  label.htmlFor = 'sea-level-input'
  const value = element('output', 'depth-ruler__value')
  value.htmlFor.add('sea-level-input')
  // Le curseur annonce déjà sa valeur : éviter une double lecture.
  value.setAttribute('aria-live', 'off')
  head.append(label, value)

  const scale = element('div', 'depth-ruler__scale')
  scale.setAttribute('aria-hidden', 'true')
  for (const { kind, position } of rulerTicks()) {
    const tick = element('span', `depth-ruler__tick depth-ruler__tick--${kind}`)
    tick.style.setProperty('--position', String(position))
    scale.append(tick)
  }
  for (const level of RULER_MARKS) {
    const unit = level === SEA_LEVEL_MIN
    const text = displaySeaLevel(level)
    const mark = element('span', 'depth-ruler__mark', unit ? text : text.slice(0, -2))
    mark.style.setProperty('--position', String(seaLevelToPosition(level)))
    scale.append(mark)
  }

  const input = element('input', 'depth-ruler__input')
  input.id = 'sea-level-input'
  input.type = 'range'
  input.min = '0'
  input.max = String(SLIDER_STEPS)
  input.step = '1'

  const ruler = element('div', 'depth-ruler__body')
  ruler.append(scale, input)
  const status = element('p', 'depth-ruler__status')
  status.setAttribute('role', 'status')
  root.append(title, head, ruler, status)
  parent.append(root)

  input.addEventListener('input', () => {
    state.seaLevel.set(positionToSeaLevel(Number(input.value) / SLIDER_STEPS))
  })
  input.addEventListener('keydown', (event) => {
    const next = seaLevelForKey(event.key, state.seaLevel.get())
    if (next === undefined) return
    event.preventDefault()
    state.seaLevel.set(next)
  })

  const unsubscribe = [
    state.seaLevel.subscribe((level) => {
      input.value = String(Math.round(seaLevelToPosition(level) * SLIDER_STEPS))
      input.setAttribute('aria-valuetext', formatSeaLevel(level))
      value.textContent = displaySeaLevel(level)
    }),
    state.reliefStatus.subscribe((reliefStatus) => {
      input.disabled = reliefStatus !== 'ready'
      status.textContent = STATUS_TEXT[reliefStatus]
    }),
  ]
  return {
    dispose: () => {
      for (const off of unsubscribe) off()
      root.remove()
    },
  }
}
