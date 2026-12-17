import { DirectionalLight, Vector3, type Camera } from 'three/webgpu'
import { GLOBE_COLORS } from '@/shared/theme/tokens'

/** Écart par défaut entre l'axe de vue et la lumière, en degrés. */
export const DEFAULT_LIGHT_OFFSET_DEG = 40
/** Lumière venant du haut à gauche, comme dans l'ombrage des cartes de relief. */
const LIGHT_ROLL = (3 * Math.PI) / 4

/** Direction vers la lumière dans le repère de la caméra, qui regarde vers -Z. */
export function lightDirection(offsetDeg: number): Vector3 {
  const offset = (offsetDeg * Math.PI) / 180
  return new Vector3(
    Math.sin(offset) * Math.cos(LIGHT_ROLL),
    Math.sin(offset) * Math.sin(LIGHT_ROLL),
    Math.cos(offset),
  )
}

export interface CameraLight {
  readonly light: DirectionalLight
  update(camera: Camera): void
}

/**
 * Lumière qui suit la caméra avec un décalage franc : tout le globe reste lisible en tournant,
 * et le relief garde ses ombres. Alignée sur le regard (0°), elle l'écraserait.
 */
export function createCameraLight(offsetDeg = DEFAULT_LIGHT_OFFSET_DEG): CameraLight {
  // Intensité pi : une surface mate face à la lumière rend la teinte exacte du thème.
  const light = new DirectionalLight(GLOBE_COLORS.light, Math.PI)
  const direction = lightDirection(offsetDeg)
  return {
    light,
    update: (camera) => {
      // La cible reste à l'origine, centre du globe.
      light.position.copy(direction).applyQuaternion(camera.quaternion).multiplyScalar(10)
    },
  }
}
