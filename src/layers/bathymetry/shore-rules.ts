/** Réglages du trait de rivage, sans Three.js. Choix et captures : ADR 0006. */

type Offset = readonly [number, number]

/** Distance des sondes au centre, en px CSS. Fixe l'épaisseur du trait. */
export const LINE_RADIUS_PX = 0.6

/** Points sondés pour le trait : le centre et ses quatre côtés. */
export const PROBES: readonly Offset[] = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

/** Seuils du trait sur `4c(1-c)`, où `c` est la part immergée : 1 à mi-chemin entre terre et eau. */
export const SHORE_EDGES = [0.2, 0.75] as const

/**
 * Cercles sondés autour du pixel, en px CSS. Sur chacun, on compte les passages entre terre et eau :
 * 2 devant une côte franche, 0 autour d'un îlot plus petit que le cercle, 4 ou plus dans un relief
 * émietté. Le trait n'est gardé que si la côte est franche à toutes ces échelles.
 */
export const RING_RADII_PX = [4, 8, 14] as const

/** Taille minimale d'un cercle, en points de la carte par px de rayon : compte une fois zoomé. */
export const RING_TEXELS_PER_PX = 0.6

const RING_STEPS = 12

/** Nombre de passages où le trait apparaît, puis disparaît. */
export const COAST_CROSSINGS = { appear: [0.8, 1.6], vanish: [2.4, 3.4] } as const

/** Points d'un cercle de rayon 1. */
export function ringOffsets(): Offset[] {
  return Array.from({ length: RING_STEPS }, (_, i) => {
    const angle = (i / RING_STEPS) * 2 * Math.PI
    return [Math.cos(angle), Math.sin(angle)]
  })
}
