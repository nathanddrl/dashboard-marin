import { PerspectiveCamera, TOUCH } from 'three/webgpu'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { COVERED_RADIUS, framingFov, rotateSpeedFor, touchSpeeds } from '@/core/framing'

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
  let touching = false
  const updateSpeeds = (): void => {
    const distance = controls.getDistance()
    const touch = touchSpeeds(distance, camera.fov)
    controls.rotateSpeed = touching ? touch.rotate : rotateSpeedFor(distance, homeDistance)
    controls.zoomSpeed = touching ? touch.zoom : 1
  }
  const onPointerDown = (event: PointerEvent): void => {
    touching = event.pointerType === 'touch'
    updateSpeeds()
  }
  // La molette ne passe pas par un pointeur : elle reprend la vitesse de la souris.
  const onWheel = (): void => {
    touching = false
    updateSpeeds()
  }
  controls.addEventListener('change', updateSpeeds)
  domElement.addEventListener('pointerdown', onPointerDown, { capture: true })
  domElement.addEventListener('wheel', onWheel, { capture: true, passive: true })
  return {
    camera,
    controls,
    dispose: () => {
      domElement.removeEventListener('pointerdown', onPointerDown, { capture: true })
      domElement.removeEventListener('wheel', onWheel, { capture: true })
      controls.dispose()
    },
  }
}
