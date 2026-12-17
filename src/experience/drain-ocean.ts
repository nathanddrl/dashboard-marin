import type { Scene } from 'three/webgpu'
import type { Moment } from '@/experience/experience'
import { BathymetryLayer, type BathymetryOptions } from '@/layers/bathymetry/bathymetry-layer'
import type { LayerRegistry } from '@/layers/layer-registry'
import type { AppState } from '@/shared/app-state'

/** Premier moment : vider l'océan pour révéler le relief. */
export class DrainOcean implements Moment {
  readonly id = 'drain-ocean'
  private readonly layers: LayerRegistry
  private readonly scene: Scene
  private readonly state: AppState
  private readonly options: BathymetryOptions
  private layer: BathymetryLayer | undefined

  constructor(
    host: { readonly layers: LayerRegistry; readonly scene: Scene },
    state: AppState,
    options: BathymetryOptions = {},
  ) {
    this.layers = host.layers
    this.scene = host.scene
    this.state = state
    this.options = options
  }

  async enter(): Promise<void> {
    if (this.layer) return
    const layer = new BathymetryLayer(this.state.seaLevel, this.options)
    this.layer = layer
    this.layers.register(layer)
    this.state.reliefStatus.set('loading')
    try {
      await layer.load()
      if (this.layer !== layer) return // sorti du moment pendant le chargement
      layer.attach(this.scene)
      this.state.credits.set([{ label: 'Bathymétrie', source: layer.meta.source }])
      this.state.reliefStatus.set('ready')
    } catch (error) {
      if (this.layer !== layer) return
      this.state.reliefStatus.set('error')
      throw error
    }
  }

  exit(): Promise<void> {
    this.dispose()
    return Promise.resolve()
  }

  dispose(): void {
    if (!this.layer) return
    this.layer = undefined
    this.layers.unregister('bathymetry')
    this.state.credits.set([])
  }
}
