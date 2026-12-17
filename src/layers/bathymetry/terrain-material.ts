import { MeshStandardNodeMaterial, type DataTexture, type Node } from 'three/webgpu'
import {
  color,
  cross,
  float,
  mix,
  normalGeometry,
  positionLocal,
  texture,
  transformNormalToView,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl'
import { screenSlope, shoreline, submerged } from '@/layers/bathymetry/contour-line'
import { COARSE_STEP } from '@/layers/bathymetry/height-texture'
import {
  LAND_RAMP,
  linearRamp,
  SEABED_RAMP,
  smoothRamp,
  WATER_RAMP,
} from '@/layers/bathymetry/terrain-ramps'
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

  const ground = toMeters(texture(heights, uv()))
  const slope = screenSlope(ground)
  const seabed = submerged(ground, float(0), slope)
  const groundColor = mix(smoothRamp(LAND_RAMP, ground), smoothRamp(SEABED_RAMP, ground), seabed)

  const water = submerged(ground, seaLevel, slope)
  const waterColor = linearRamp(WATER_RAMP, seaLevel.sub(ground))
  const surface = mix(groundColor, waterColor, water)

  // Carte un peu plus lisse que le relief : le trait ne suit pas le grain du terrain.
  // Gradients explicites et doublés, donc un niveau de mip au-dessus.
  const softX = uv().dFdx().mul(2).toVar()
  const softY = uv().dFdy().mul(2).toVar()
  const softHeightAt = (at: Node<'vec2'>): Node<'float'> =>
    toMeters(texture(heights, at).grad(softX, softY))
  const shore = shoreline(softHeightAt, seaLevel, height)

  const material = new MeshStandardNodeMaterial({ metalness: 0, roughness: 1 })
  material.positionNode = positionLocal.mul(
    float(1).add(vertexHeight.max(seaLevel).mul(reliefScale)),
  )
  material.normalNode = transformNormalToView(mix(reliefNormal, up, water).normalize())
  material.colorNode = mix(surface, color(GLOBE_COLORS.shoreline), shore)
  return material
}
