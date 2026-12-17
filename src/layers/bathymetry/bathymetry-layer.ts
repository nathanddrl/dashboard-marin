import { Mesh, SphereGeometry, type Scene } from 'three/webgpu'
import { loadGebco } from '@/data/bathymetry/gebco'
import type { HeightMap } from '@/data/height-map'
import { DEFAULT_EXAGGERATION, EARTH_RADIUS, reliefScale } from '@/globe/earth'
import { BATHYMETRY_META } from '@/layers/bathymetry/bathymetry-meta'
import { createHeightTexture } from '@/layers/bathymetry/height-texture'
import { createTerrainMaterial, createTerrainUniforms } from '@/layers/bathymetry/terrain-material'
import type { Layer } from '@/layers/layer'
import { DisposableStack } from '@/shared/dispose'

/** Segments en longitude, moitié en latitude. Coût mesuré dans l'ADR 0003. */
export const DEFAULT_SEGMENTS = 1024

export interface BathymetryOptions {
  readonly exaggeration?: number
  readonly segments?: number
  /** Source des altitudes, remplaçable dans les tests. */
  readonly loadHeights?: (signal: AbortSignal) => Promise<HeightMap>
}

/** Relief mondial, terres et fonds marins. */
export class BathymetryLayer implements Layer {
  readonly id = 'bathymetry'
  readonly meta = BATHYMETRY_META

  private readonly options: BathymetryOptions
  private readonly uniforms: ReturnType<typeof createTerrainUniforms>
  private readonly resources = new DisposableStack()
  private readonly abort = new AbortController()
  private mesh: Mesh | undefined
  private visible = true

  constructor(options: BathymetryOptions = {}) {
    this.options = options
    this.uniforms = createTerrainUniforms(reliefScale(options.exaggeration ?? DEFAULT_EXAGGERATION))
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

  update(): void {
    // Relief statique.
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
