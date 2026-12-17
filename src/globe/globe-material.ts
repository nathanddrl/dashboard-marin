import { MeshStandardNodeMaterial } from 'three/webgpu'
import { color, mix, normalWorld, smoothstep } from 'three/tsl'

/** Matériau provisoire (TSL) : gris neutre, léger dégradé nord-sud pour lire la rotation. */
export function createGlobeMaterial(): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial()
  const band = smoothstep(-1, 1, normalWorld.y)
  material.colorNode = mix(color(0x5c6670), color(0x9aa3ab), band)
  material.roughness = 0.9
  material.metalness = 0
  return material
}
