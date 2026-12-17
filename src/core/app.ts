import { AmbientLight, DirectionalLight, Scene } from 'three/webgpu'
import { createCameraRig } from '@/core/camera'
import { startLoop } from '@/core/loop'
import { createRenderer } from '@/core/renderer'
import { observeResize } from '@/core/resize'
import { Globe } from '@/globe/globe'
import { LayerRegistry } from '@/layers/layer-registry'
import { DisposableStack, type Disposable } from '@/shared/dispose'
import type { EventBus } from '@/shared/event-bus'
import type { AppEvents } from '@/shared/events'

const STATS_INTERVAL_S = 0.5

export interface App extends Disposable {
  readonly layers: LayerRegistry
}

/** Assemble le rendu. Ne touche jamais au DOM de l'UI : tout passe par le bus. */
export async function createApp(
  container: HTMLElement,
  bus: EventBus<AppEvents>,
  options: { forceWebGL: boolean },
): Promise<App> {
  const stack = new DisposableStack()
  const { renderer, backend } = await createRenderer(container, options)
  stack.add({
    dispose: () => {
      void renderer.dispose()
      renderer.domElement.remove()
    },
  })

  const scene = new Scene()
  const sun = new DirectionalLight(0xffffff, 2.5)
  sun.position.set(3, 2, 4)
  scene.add(sun, new AmbientLight(0xffffff, 0.35))

  const rig = stack.add(createCameraRig(renderer.domElement))
  const stopResize = observeResize(container, renderer, rig.camera)
  stack.add({ dispose: stopResize })

  const globe = stack.add(new Globe())
  globe.attach(scene)
  const layers = stack.add(new LayerRegistry())

  let frames = 0
  let sinceStats = 0
  const stopLoop = startLoop(renderer, (time, delta) => {
    rig.controls.update()
    globe.update(delta)
    layers.update(time, delta)
    renderer.render(scene, rig.camera)
    frames += 1
    sinceStats += delta
    if (sinceStats >= STATS_INTERVAL_S) {
      bus.emit('frame:stats', { fps: Math.round(frames / sinceStats) })
      frames = 0
      sinceStats = 0
    }
  })
  stack.add({ dispose: stopLoop })

  bus.emit('renderer:ready', { backend })
  return {
    layers,
    dispose: () => {
      stack.dispose()
    },
  }
}
