import { PerspectiveCamera } from 'three/webgpu'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export interface CameraRig {
  readonly camera: PerspectiveCamera
  readonly controls: OrbitControls
  dispose(): void
}

export function createCameraRig(domElement: HTMLElement): CameraRig {
  const camera = new PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.set(0, 0.6, 3.2)
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.enablePan = false
  controls.minDistance = 1.5
  controls.maxDistance = 8
  return {
    camera,
    controls,
    dispose: () => {
      controls.dispose()
    },
  }
}
