import { PerspectiveCamera, Vector3 } from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { createCameraLight, DEFAULT_LIGHT_OFFSET_DEG } from '@/core/camera-light'

describe('createCameraLight', () => {
  it.each([0, 30, DEFAULT_LIGHT_OFFSET_DEG, 45])(
    "garde %d° avec l'axe de vue, où que soit la caméra",
    (offset) => {
      const camera = new PerspectiveCamera()
      const sun = createCameraLight(offset)
      for (const position of [new Vector3(0, 0, 3), new Vector3(-2, 1, -1)]) {
        camera.position.copy(position)
        camera.lookAt(0, 0, 0)
        sun.update(camera)
        const angle = (sun.light.position.angleTo(position) * 180) / Math.PI
        expect(angle).toBeCloseTo(offset, 3)
      }
    },
  )
})
