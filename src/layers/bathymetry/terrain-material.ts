import { MeshStandardNodeMaterial, type DataTexture, type Node } from 'three/webgpu'
import {
  color,
  cross,
  float,
  fwidth,
  mix,
  normalGeometry,
  positionLocal,
  smoothstep,
  texture,
  transformNormalToView,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl'
import { COARSE_STEP } from '@/layers/bathymetry/height-texture'
import { GLOBE_COLORS } from '@/shared/theme/tokens'

/** Uniforms du relief. Partagés avec la couche, qui les met à jour. */
export function createTerrainUniforms(initialScale: number) {
  return {
    /** Unités de scène par mètre, exagération comprise. */
    reliefScale: uniform(initialScale),
    /** Niveau de la mer affiché, en mètres. */
    seaLevel: uniform(0),
  }
}

export type TerrainUniforms = ReturnType<typeof createTerrainUniforms>

/** Altitude en mètres depuis un échantillon de la texture à deux canaux. */
function toMeters(sample: Node<'vec4'>): Node<'float'> {
  return sample.r.mul(COARSE_STEP).add(sample.g)
}

/**
 * Relief et eau du globe sur une seule surface : les sommets sous le niveau de la mer sont
 * remontés à ce niveau et peints en eau. Aucun z-fighting possible sur les côtes.
 */
export function createTerrainMaterial(
  heights: DataTexture,
  uniforms: TerrainUniforms,
): MeshStandardNodeMaterial {
  const { width, height } = heights.image
  const { reliefScale, seaLevel } = uniforms

  const vertexHeight = toMeters(texture(heights, uv()).level(float(0)))

  // Pente par différences centrales, un texel de chaque côté, en unités de scène par radian.
  const heightAt = (du: number, dv: number): Node<'float'> =>
    toMeters(texture(heights, uv().add(vec2(du, dv))))
  const up = normalGeometry.normalize()
  // Les méridiens se resserrent vers les pôles ; borné pour ne pas diviser par zéro.
  const cosLatitude = up.xz.length().max(0.03)
  const slopeEast = heightAt(1 / width, 0)
    .sub(heightAt(-1 / width, 0))
    .mul(reliefScale)
    .div(cosLatitude.mul((4 * Math.PI) / width))
  const slopeNorth = heightAt(0, 1 / height)
    .sub(heightAt(0, -1 / height))
    .mul(reliefScale)
    .div((2 * Math.PI) / height)
  const east = vec3(up.z, 0, up.x.negate()).div(cosLatitude)
  const north = cross(up, east)
  const reliefNormal = up.sub(east.mul(slopeEast)).sub(north.mul(slopeNorth)).normalize()

  // Rampe provisoire neutre : du gris sombre des fosses au gris clair des sommets.
  const ground = toMeters(texture(heights, uv()))
  const seabed = mix(
    color(GLOBE_COLORS.seabedDeep),
    color(GLOBE_COLORS.seabedShallow),
    smoothstep(-8000, -200, ground),
  )
  const groundColor = mix(seabed, color(GLOBE_COLORS.landHigh), smoothstep(-200, 4500, ground))

  // Eau là où le fond est sous le niveau. Bord adouci sur un pixel, côté mer seulement.
  const depth = seaLevel.sub(ground)
  const water = smoothstep(0, fwidth(depth).clamp(0.5, 400), depth)
  // Absorption : plus la colonne d'eau est haute, plus la teinte est sombre.
  const absorption = float(1).sub(depth.max(0).div(-2200).exp())
  const waterColor = mix(
    color(GLOBE_COLORS.waterShallow),
    color(GLOBE_COLORS.waterDeep),
    absorption,
  )

  const material = new MeshStandardNodeMaterial({ metalness: 0 })
  material.positionNode = positionLocal.mul(
    float(1).add(vertexHeight.max(seaLevel).mul(reliefScale)),
  )
  material.normalNode = transformNormalToView(mix(reliefNormal, up, water).normalize())
  material.colorNode = mix(groundColor, waterColor, water)
  material.roughnessNode = mix(float(0.95), float(0.7), water)
  return material
}
