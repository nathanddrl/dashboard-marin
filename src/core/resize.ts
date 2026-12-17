import type { PerspectiveCamera, WebGPURenderer } from 'three/webgpu'

/** En portrait, élargit le champ vertical pour que le globe reste entier en largeur. */
function fovFor(baseFov: number, aspect: number): number {
  if (aspect >= 1) return baseFov
  const half = Math.atan(Math.tan((baseFov * Math.PI) / 360) / aspect)
  return (half * 360) / Math.PI
}

/** Suit la taille du conteneur et met à jour renderer et caméra. Retourne la fonction d'arrêt. */
export function observeResize(
  container: HTMLElement,
  renderer: WebGPURenderer,
  camera: PerspectiveCamera,
): () => void {
  const baseFov = camera.fov
  const apply = (): void => {
    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)
    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.fov = fovFor(baseFov, camera.aspect)
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(apply)
  observer.observe(container)
  apply()
  return () => {
    observer.disconnect()
  }
}
