import type { Node } from 'three/webgpu'
import { Fn, If, screenDPR, smoothstep, uv } from 'three/tsl'
import {
  COAST_CROSSINGS,
  LINE_RADIUS_PX,
  PROBES,
  RING_RADII_PX,
  RING_TEXELS_PER_PX,
  ringOffsets,
  SHORE_EDGES,
} from '@/layers/bathymetry/shore-rules'

/** Altitude en un point. Appelée dans un branchement : aucune dérivée implicite. */
type HeightAt = (at: Node<'vec2'>) => Node<'float'>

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

/** Part immergée en plusieurs points autour du pixel ; `right` et `up` sont les pas, en uv. */
function probeWater(
  offsets: readonly (readonly [number, number])[],
  right: Node<'vec2'>,
  up: Node<'vec2'>,
  heightAt: HeightAt,
  level: Node<'float'>,
  slope: Node<'float'>,
): Node<'float'>[] {
  return offsets.map(([x, y]) =>
    submerged(heightAt(uv().add(right.mul(x)).add(up.mul(y))), level, slope).toVar(),
  )
}

/**
 * Trait de rivage, d'épaisseur constante à l'écran. Le trait suit le vrai passage du niveau : les
 * altitudes voisines sont sondées, jamais extrapolées, sinon le rebord d'un plateau dessinerait un
 * faux rivage au large. Il s'efface là où la côte n'est pas franche (voir `shore-rules.ts`).
 */
export function shoreline(
  heightAt: HeightAt,
  level: Node<'float'>,
  textureHeight: number,
): Node<'float'> {
  const slope = screenSlope(heightAt(uv()))
  const step = screenDPR.mul(LINE_RADIUS_PX)
  const wet = probeWater(
    PROBES,
    uv().dFdx().mul(step),
    uv().dFdy().mul(step),
    heightAt,
    level,
    slope,
  )
  const coverage = wet.reduce((sum, value) => sum.add(value)).div(PROBES.length)
  const line = smoothstep(...SHORE_EDGES, coverage.mul(coverage.oneMinus()).mul(4))

  // Mesuré le long des méridiens, dont l'espacement ne change pas avec la latitude.
  const texelsPerPx = uv().y.dFdx().pow(2).add(uv().y.dFdy().pow(2)).sqrt().mul(textureHeight)
  const pxPerTexel = texelsPerPx.max(1e-4).reciprocal()

  return Fn(() => {
    const kept = line.toVar()
    // Dérivées prises hors du branchement : WGSL les interdit à l'intérieur.
    const right = uv().dFdx().toVar()
    const up = uv().dFdy().toVar()
    const minReach = pxPerTexel.mul(RING_TEXELS_PER_PX).toVar()
    const pixelSlope = slope.toVar()
    // Les cercles ne coûtent que là où un trait existe, soit très peu de pixels.
    If(kept.greaterThan(0), () => {
      for (const radius of RING_RADII_PX) {
        const reach = screenDPR.max(minReach).mul(radius)
        const ring = probeWater(
          ringOffsets(),
          right.mul(reach),
          up.mul(reach),
          heightAt,
          level,
          pixelSlope,
        )
        const crossings = ring
          .map((value, i) => value.sub(ring[(i + 1) % ring.length] ?? value).abs())
          .reduce((sum, value) => sum.add(value))
        kept.mulAssign(smoothstep(...COAST_CROSSINGS.appear, crossings))
        kept.mulAssign(smoothstep(...COAST_CROSSINGS.vanish, crossings).oneMinus())
      }
    })
    return kept
  })()
}
