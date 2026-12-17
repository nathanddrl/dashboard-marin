import { EARTH_RADIUS } from '@/globe/earth'

/**
 * Rayon que la découpe du carnet doit toujours laisser plein, en rayons du globe. Mer vidée, la
 * surface rentre jusqu'au fond des fosses : -10 475 m à x20 donnent 0,967.
 */
export const COVERED_RADIUS = 0.967

/**
 * Champ vertical, en degrés, pour qu'une sphère de ce rayon touche les bords du canvas.
 * Le contour visible d'une sphère est son cône tangent, d'où le sinus.
 */
export function framingFov(distance: number, radius: number): number {
  return (2 * Math.asin(radius / distance) * 180) / Math.PI
}

/**
 * Vitesse de rotation selon la distance, 1 au cadrage de départ. Elle suit la hauteur au-dessus de
 * la surface : un même geste déplace l'image d'autant de pixels, de près comme de loin.
 */
export function rotateSpeedFor(distance: number, homeDistance: number): number {
  return (distance - EARTH_RADIUS) / (homeDistance - EARTH_RADIUS)
}
