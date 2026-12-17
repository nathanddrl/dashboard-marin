/** Niveau de la mer, en mètres par rapport au niveau actuel. */
export const SEA_LEVEL_MAX = 0
export const SEA_LEVEL_MIN = -11000

/** Plateaux continentaux : les petits pas du clavier comptent jusqu'ici. */
const SHELF_LEVEL = -200

/** Ramène une valeur dans les bornes, au mètre près. Une valeur non numérique donne 0. */
export function clampSeaLevel(level: number): number {
  if (Number.isNaN(level)) return SEA_LEVEL_MAX
  const bounded = Math.min(SEA_LEVEL_MAX, Math.max(SEA_LEVEL_MIN, level))
  return Math.round(bounded) + 0 // + 0 évite -0
}

/**
 * Position du curseur (0 à 1) vers niveau. Course quadratique : en linéaire, les plateaux
 * continentaux tiendraient dans 2 % de la course.
 */
export function positionToSeaLevel(position: number): number {
  const bounded = Math.min(1, Math.max(0, position))
  return clampSeaLevel(SEA_LEVEL_MIN * bounded * bounded)
}

export function seaLevelToPosition(level: number): number {
  return Math.sqrt(clampSeaLevel(level) / SEA_LEVEL_MIN)
}

/** Pas du clavier : 10 m sur les plateaux, 100 m au-delà, 1 000 m pour un grand pas. */
export function stepSeaLevel(level: number, direction: 1 | -1, large = false): number {
  const onShelf = direction === 1 ? level >= SHELF_LEVEL : level > SHELF_LEVEL
  const step = large ? 1000 : onShelf ? 10 : 100
  return clampSeaLevel(level + direction * step)
}
