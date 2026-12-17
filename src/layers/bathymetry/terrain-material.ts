import { MeshStandardNodeMaterial, type DataTexture, type Node } from 'three/webgpu'
import {
  color,
  cross,
  float,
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

/** Uniforms du relief. Partagés avec la couche, qui les met à jour. */
export function createTerrainUniforms(initialScale: number) {
  return {
    /** Unités de scène par mètre, exagération comprise. */
    reliefScale: uniform(initialScale),
  }
}

export type TerrainUniforms = ReturnType<typeof createTerrainUniforms>

/** Altitude en mètres depuis un échantillon de la texture à deux canaux. */
function toMeters(sample: Node<'vec4'>): Node<'float'> {
  return sample.r.mul(COARSE_STEP).add(sample.g)
}

/** Relief du globe : sommets déplacés et normales recalculées depuis la carte d'altitude. */
export function createTerrainMaterial(
  heights: DataTexture,
  uniforms: TerrainUniforms,
): MeshStandardNodeMaterial {
  const { width, height } = heights.image
  const { reliefScale } = uniforms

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
  const seabed = mix(color(0x55595c), color(0x8d9193), smoothstep(-8000, -200, ground))
  const groundColor = mix(seabed, color(0xc9cbcc), smoothstep(-200, 4500, ground))

  const material = new MeshStandardNodeMaterial({ metalness: 0 })
  material.positionNode = positionLocal.mul(float(1).add(vertexHeight.mul(reliefScale)))
  material.normalNode = transformNormalToView(reliefNormal)
  material.colorNode = groundColor
  material.roughnessNode = float(0.95)
  return material
}
