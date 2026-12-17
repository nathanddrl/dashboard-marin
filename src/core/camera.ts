import { PerspectiveCamera, TOUCH } from 'three/webgpu'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { COVERED_RADIUS, framingFov, rotateSpeedFor } from '@/core/framing'

export interface CameraRig {
  readonly camera: PerspectiveCamera
  readonly controls: OrbitControls
  dispose(): void
}

export function createCameraRig(domElement: HTMLElement): CameraRig {
  const camera = new PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.set(0, 0.6, 3.2)
  // Au départ, le globe remplit sa découpe. C'est aussi le recul maximal : jamais de vide autour.
  const homeDistance = camera.position.length()
  camera.fov = framingFov(homeDistance, COVERED_RADIUS)
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.enablePan = false
  // Un doigt tourne, deux doigts pincent. La page mobile ne défile pas : rien à lui céder.
  controls.touches = { ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN }
  controls.minDistance = 1.5
  controls.maxDistance = homeDistance
  controls.addEventListener('change', () => {
    controls.rotateSpeed = rotateSpeedFor(controls.getDistance(), homeDistance)
  })
  return {
    camera,
    controls,
    dispose: () => {
      controls.dispose()
    },
  }
}
