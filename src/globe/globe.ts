import { Mesh, SphereGeometry, type Scene } from 'three/webgpu'
import type { Disposable } from '@/shared/dispose'
import { createGlobeMaterial } from '@/globe/globe-material'

const EARTH_RADIUS = 1
const ROTATION_SPEED = 0.05 // rad/s

/** Planète provisoire : sphère, matériau TSL simple, rotation lente. */
export class Globe implements Disposable {
  private readonly geometry = new SphereGeometry(EARTH_RADIUS, 96, 64)
  private readonly material = createGlobeMaterial()
  private readonly mesh = new Mesh(this.geometry, this.material)

  attach(scene: Scene): void {
    scene.add(this.mesh)
  }

  update(delta: number): void {
    this.mesh.rotation.y += ROTATION_SPEED * delta
  }

  dispose(): void {
    this.mesh.removeFromParent()
    this.geometry.dispose()
    this.material.dispose()
  }
}
