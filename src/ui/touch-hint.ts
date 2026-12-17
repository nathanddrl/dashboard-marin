import '@/ui/touch-hint.css'
import type { Disposable } from '@/shared/dispose'
import { element } from '@/ui/element'

const HINT_TEXT = 'deux doigts pour tourner le globe'
const HINT_DURATION_MS = 4000
/** Trajet d'un doigt, en px, avant d'y voir un geste et non un contact. */
const GESTURE_DISTANCE = 10

export type HintState = 'waiting' | 'shown' | 'done'

/**
 * État suivant de l'indication. Elle sort au premier geste à un doigt, et plus jamais ensuite ;
 * deux doigts prouvent que le geste est connu.
 */
export function nextHintState(state: HintState, fingers: number, distance: number): HintState {
  if (fingers >= 2) return 'done'
  if (state === 'waiting' && distance >= GESTURE_DISTANCE) return 'shown'
  return state
}

/** Indication manuscrite, affichée une fois par visite puis retirée d'elle-même. */
export function mountTouchHint(parent: HTMLElement, surface: HTMLElement): Disposable {
  const root = element('p', 'touch-hint')
  root.setAttribute('role', 'status')
  parent.append(root)

  let state: HintState = 'waiting'
  let start = { x: 0, y: 0 }
  let timer: ReturnType<typeof setTimeout> | undefined

  const moveTo = (next: HintState): void => {
    if (next === state) return
    state = next
    clearTimeout(timer)
    root.textContent = state === 'shown' ? HINT_TEXT : ''
    if (state === 'shown') {
      timer = setTimeout(() => {
        moveTo('done')
      }, HINT_DURATION_MS)
    }
  }
  const onStart = (event: TouchEvent): void => {
    const touch = event.touches[0]
    if (event.touches.length === 1 && touch) start = { x: touch.clientX, y: touch.clientY }
  }
  const onMove = (event: TouchEvent): void => {
    const touch = event.touches[0]
    if (!touch) return
    const distance = Math.hypot(touch.clientX - start.x, touch.clientY - start.y)
    moveTo(nextHintState(state, event.touches.length, distance))
  }
  surface.addEventListener('touchstart', onStart, { passive: true })
  surface.addEventListener('touchmove', onMove, { passive: true })

  return {
    dispose: () => {
      clearTimeout(timer)
      surface.removeEventListener('touchstart', onStart)
      surface.removeEventListener('touchmove', onMove)
      root.remove()
    },
  }
}
