/** Rayon du globe en unités de scène. Toutes les couches partagent ce repère. */
export const EARTH_RADIUS = 1
/** Rayon moyen de la Terre, en mètres. */
export const EARTH_RADIUS_M = 6_371_000

/**
 * Exagération verticale par défaut. À l'échelle réelle, 11 km font 0,17 % du rayon : moins d'un
 * pixel. Voir docs/decisions/0003-rendu-relief.md.
 */
export const DEFAULT_EXAGGERATION = 20
export const MIN_EXAGGERATION = 1
export const MAX_EXAGGERATION = 60

export function clampExaggeration(value: number): number {
  if (Number.isNaN(value)) return DEFAULT_EXAGGERATION
  return Math.min(MAX_EXAGGERATION, Math.max(MIN_EXAGGERATION, value))
}

/** Unités de scène par mètre d'altitude, exagération comprise. */
export function reliefScale(exaggeration: number): number {
  return (clampExaggeration(exaggeration) * EARTH_RADIUS) / EARTH_RADIUS_M
}
