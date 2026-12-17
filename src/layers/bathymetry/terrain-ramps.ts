import type { Node } from 'three/webgpu'
import { color, mix, smoothstep } from 'three/tsl'
import { GLOBE_COLORS } from '@/shared/theme/tokens'

/** Dégradé entre deux valeurs en mètres : `low` jusqu'à `from`, `high` à partir de `to`. */
export interface Ramp {
  readonly from: number
  readonly to: number
  readonly low: string
  readonly high: string
}

/** Terres d'origine, selon l'altitude : kraft en plaine, papier sur les sommets. */
export const LAND_RAMP: Ramp = {
  from: 0,
  to: 4500,
  low: GLOBE_COLORS.landLow,
  high: GLOBE_COLORS.landHigh,
}

/** Fond que la mer a quitté, selon l'altitude : plus soutenu dans les profondeurs. */
export const SEABED_RAMP: Ramp = {
  from: -7000,
  to: 0,
  low: GLOBE_COLORS.seabedDeep,
  high: GLOBE_COLORS.seabedShallow,
}

/** Eau, selon la hauteur de la colonne d'eau : toujours plus sombre en descendant. */
export const WATER_RAMP: Ramp = {
  from: 0,
  to: 6500,
  low: GLOBE_COLORS.waterShallow,
  high: GLOBE_COLORS.waterDeep,
}

/** Teinte du dégradé dans le shader, en transition douce. */
export function smoothRamp(ramp: Ramp, value: Node<'float'>): Node<'vec3'> {
  return mix(color(ramp.low), color(ramp.high), smoothstep(ramp.from, ramp.to, value))
}

/** Teinte du dégradé dans le shader, proportionnelle à la valeur. */
export function linearRamp(ramp: Ramp, value: Node<'float'>): Node<'vec3'> {
  const t = value
    .sub(ramp.from)
    .div(ramp.to - ramp.from)
    .saturate()
  return mix(color(ramp.low), color(ramp.high), t)
}
