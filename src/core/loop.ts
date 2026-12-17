import type { WebGPURenderer } from 'three/webgpu'

export type FrameCallback = (time: number, delta: number) => void

/** Unique boucle de rendu de l'application. Aucun requestAnimationFrame ailleurs. */
export function startLoop(renderer: WebGPURenderer, onFrame: FrameCallback): () => void {
  let last: number | undefined
  void renderer.setAnimationLoop((now: number) => {
    const delta = last === undefined ? 0 : (now - last) / 1000
    last = now
    onFrame(now / 1000, delta)
  })
  return () => {
    void renderer.setAnimationLoop(null)
  }
}
