import '@/ui/sea-level-control.css'
import type { AppState, ReliefStatus } from '@/shared/app-state'
import type { Disposable } from '@/shared/dispose'
import {
  positionToSeaLevel,
  SEA_LEVEL_MAX,
  SEA_LEVEL_MIN,
  seaLevelToPosition,
  stepSeaLevel,
} from '@/shared/sea-level'

const SLIDER_STEPS = 1000
const MARKS = [SEA_LEVEL_MAX, -200, -4000, SEA_LEVEL_MIN]
const meters = new Intl.NumberFormat('fr-FR')

const STATUS_TEXT: Record<Exclude<ReliefStatus, 'ready'>, string> = {
  loading: 'Chargement du relief…',
  error: 'Le relief n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.',
}

export function formatSeaLevel(level: number): string {
  return `${meters.format(level)} m`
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

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/** Curseur du niveau de la mer et mention des sources. N'écrit et ne lit que l'état partagé. */
export function mountSeaLevelControl(parent: HTMLElement, state: AppState): Disposable {
  const root = element('div', 'sea-level')
  const head = element('div', 'sea-level__head')
  const label = element('label', 'sea-level__label')
  label.textContent = 'Niveau de la mer'
  label.htmlFor = 'sea-level-input'
  const value = element('output', 'sea-level__value')
  value.htmlFor.add('sea-level-input')
  // Le curseur annonce déjà sa valeur : éviter une double lecture.
  value.setAttribute('aria-live', 'off')
  head.append(label, value)

  const input = element('input', 'sea-level__input')
  input.id = 'sea-level-input'
  input.type = 'range'
  input.min = '0'
  input.max = String(SLIDER_STEPS)
  input.step = '1'

  const marks = element('div', 'sea-level__marks')
  marks.setAttribute('aria-hidden', 'true')
  for (const level of MARKS) {
    const mark = element('span', 'sea-level__mark')
    mark.style.setProperty('--position', String(seaLevelToPosition(level)))
    mark.textContent = formatSeaLevel(level)
    marks.append(mark)
  }

  const foot = element('p', 'sea-level__foot')
  foot.setAttribute('role', 'status')
  root.append(head, input, marks, foot)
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

  const renderFoot = (): void => {
    const status = state.reliefStatus.get()
    foot.textContent =
      status === 'ready'
        ? state.credits
            .get()
            .map(({ label, meta }) => `${label} : ${meta.source}`)
            .join(', ')
        : STATUS_TEXT[status]
  }
  const unsubscribe = [
    state.seaLevel.subscribe((level) => {
      const text = formatSeaLevel(level)
      input.value = String(Math.round(seaLevelToPosition(level) * SLIDER_STEPS))
      input.setAttribute('aria-valuetext', text)
      value.textContent = text
    }),
    state.reliefStatus.subscribe((status) => {
      input.disabled = status !== 'ready'
      renderFoot()
    }),
    state.credits.subscribe(renderFoot),
  ]
  return {
    dispose: () => {
      for (const off of unsubscribe) off()
      root.remove()
    },
  }
}
