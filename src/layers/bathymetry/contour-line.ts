import type { Node } from 'three/webgpu'
import { smoothstep } from 'three/tsl'

/**
 * Pente minimale, en mètres par pixel. Évite une division par zéro sur un fond plat, où la courbe
 * n'a pas de place précise.
 */
const MIN_SLOPE_M_PER_PX = 0.4

/** Pente de l'altitude à l'écran, en mètres par pixel physique. */
export function screenSlope(altitude: Node<'float'>): Node<'float'> {
  return altitude.dFdx().pow(2).add(altitude.dFdy().pow(2)).sqrt().max(MIN_SLOPE_M_PER_PX)
}

/** 1 sous le niveau, 0 au-dessus, avec un bord adouci sur un pixel. */
export function submerged(
  altitude: Node<'float'>,
  level: Node<'float'>,
  slope: Node<'float'>,
): Node<'float'> {
  return smoothstep(slope.mul(-0.5), slope.mul(0.5), level.sub(altitude))
}
