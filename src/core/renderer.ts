import { WebGPURenderer } from 'three/webgpu'
import type { Backend } from '@/shared/events'

export interface RendererHandle {
  readonly renderer: WebGPURenderer
  readonly backend: Backend
}

/**
 * Crée le renderer et attend son initialisation. WebGPURenderer retombe seul en WebGL2
 * si WebGPU manque ; `forceWebGL` permet de tester ce repli.
 */
export async function createRenderer(
  container: HTMLElement,
  options: { forceWebGL: boolean },
): Promise<RendererHandle> {
  const renderer = new WebGPURenderer({ antialias: true, forceWebGL: options.forceWebGL })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  // Sans couleur de fond, le canvas reste transparent : le globe se pose sur le papier.
  container.appendChild(renderer.domElement)
  await renderer.init()
  // Les types de three n'exposent pas ce drapeau, il existe bien à l'exécution.
  const flags = renderer.backend as { isWebGPUBackend?: boolean }
  const backend: Backend = flags.isWebGPUBackend === true ? 'webgpu' : 'webgl2'
  return { renderer, backend }
}
