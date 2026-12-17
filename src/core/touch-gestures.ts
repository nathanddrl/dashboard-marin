import { TOUCH } from 'three/webgpu'
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js'

/** À partir de deux doigts, le geste appartient au globe et non à la page. */
export function isGlobeGesture(fingers: number): boolean {
  return fingers >= 2
}

/**
 * Gestes coopératifs, au toucher seulement : un doigt fait défiler la page, deux doigts tournent
 * et zooment le globe. Retourne la fonction d'arrêt.
 */
export function useCooperativeTouch(
  controls: Pick<OrbitControls, 'touches'>,
  domElement: HTMLElement,
): () => void {
  controls.touches = { ONE: null, TWO: TOUCH.DOLLY_ROTATE }
  // OrbitControls pose `none` à sa création, ce qui bloque le défilement.
  domElement.style.touchAction = 'pan-y'
  // Sans ça, le navigateur peut prendre deux doigts pour un défilement et annuler le geste.
  const keepGesture = (event: TouchEvent): void => {
    if (isGlobeGesture(event.touches.length) && event.cancelable) event.preventDefault()
  }
  domElement.addEventListener('touchmove', keepGesture, { passive: false })
  return () => {
    domElement.removeEventListener('touchmove', keepGesture)
  }
}
