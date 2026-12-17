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
