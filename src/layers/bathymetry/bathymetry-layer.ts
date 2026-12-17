import { Mesh, SphereGeometry, type Scene } from 'three/webgpu'
import { loadGebco } from '@/data/bathymetry/gebco'
import type { HeightMap } from '@/data/height-map'
import { DEFAULT_EXAGGERATION, EARTH_RADIUS, reliefScale } from '@/globe/earth'
import { BATHYMETRY_META } from '@/layers/bathymetry/bathymetry-meta'
import { createHeightTexture } from '@/layers/bathymetry/height-texture'
import { createTerrainMaterial, createTerrainUniforms } from '@/layers/bathymetry/terrain-material'
import type { Layer } from '@/layers/layer'
import { DisposableStack } from '@/shared/dispose'
import type { Store } from '@/shared/store'

/** Segments en longitude, moitié en latitude. Coût mesuré dans l'ADR 0003. */
export const DEFAULT_SEGMENTS = 1024

/** Rapidité avec laquelle l'eau rejoint le niveau demandé, par seconde. */
const SEA_LEVEL_RESPONSE = 14

/** Rapproche le niveau affiché du niveau demandé, sans dépendre du nombre d'images par seconde. */
export function approachSeaLevel(current: number, target: number, delta: number): number {
  const next = target + (current - target) * Math.exp(-SEA_LEVEL_RESPONSE * delta)
  return Math.abs(next - target) < 0.5 ? target : next
}

export interface BathymetryOptions {
  readonly exaggeration?: number
  readonly segments?: number
  /** Source des altitudes, remplaçable dans les tests. */
  readonly loadHeights?: (signal: AbortSignal) => Promise<HeightMap>
}

/** Relief mondial, terres et fonds marins, sous une mer dont le niveau suit l'état partagé. */
export class BathymetryLayer implements Layer {
  readonly id = 'bathymetry'
  readonly meta = BATHYMETRY_META

  private readonly seaLevel: Pick<Store<number>, 'get'>
  private readonly options: BathymetryOptions
  private readonly uniforms: ReturnType<typeof createTerrainUniforms>
  private readonly resources = new DisposableStack()
  private readonly abort = new AbortController()
  private mesh: Mesh | undefined
  private visible = true

  constructor(seaLevel: Pick<Store<number>, 'get'>, options: BathymetryOptions = {}) {
    this.seaLevel = seaLevel
    this.options = options
    this.uniforms = createTerrainUniforms(reliefScale(options.exaggeration ?? DEFAULT_EXAGGERATION))
    this.uniforms.seaLevel.value = seaLevel.get()
  }

  async load(): Promise<void> {
    const map = await (this.options.loadHeights ?? loadGebco)(this.abort.signal)
    // Libérée pendant le chargement : ne rien allouer.
    if (this.abort.signal.aborted || this.mesh) return
    const segments = this.options.segments ?? DEFAULT_SEGMENTS
    const geometry = this.resources.add(new SphereGeometry(EARTH_RADIUS, segments, segments / 2))
    const heights = this.resources.add(createHeightTexture(map))
    const material = this.resources.add(createTerrainMaterial(heights, this.uniforms))
    this.mesh = new Mesh(geometry, material)
    this.mesh.visible = this.visible
  }

  attach(scene: Scene): void {
    if (this.mesh) scene.add(this.mesh)
  }

  setExaggeration(value: number): void {
    this.uniforms.reliefScale.value = reliefScale(value)
  }

  update(_time: number, delta: number): void {
    const { seaLevel } = this.uniforms
    seaLevel.value = approachSeaLevel(seaLevel.value, this.seaLevel.get(), delta)
  }

  setVisible(visible: boolean): void {
    this.visible = visible
    if (this.mesh) this.mesh.visible = visible
  }

  dispose(): void {
    this.abort.abort()
    this.mesh?.removeFromParent()
    this.mesh = undefined
    this.resources.dispose()
  }
}
