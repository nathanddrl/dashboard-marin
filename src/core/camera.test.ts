import { TOUCH } from 'three/webgpu'
import { describe, expect, it, vi } from 'vitest'
import { createCameraRig } from '@/core/camera'

type Listener = (event: { pointerType: string }) => void

function createSurface() {
  // Le nôtre est le seul `pointerdown` posé avec des options.
  let onPress: Listener = () => undefined
  const listeners = {
    addEventListener: (type: string, listener: Listener, options?: object) => {
      if (type === 'pointerdown' && options) onPress = listener
    },
    removeEventListener: vi.fn(),
  }
  const surface = {
    ...listeners,
    style: { touchAction: '' },
    ownerDocument: listeners,
    getRootNode: () => listeners,
    clientHeight: 300,
  } as unknown as HTMLElement
  const press = (pointerType: string): void => {
    onPress({ pointerType })
  }
  return { surface, press }
}

describe('createCameraRig', () => {
  it('tourne à un doigt et zoome à deux, sans déplacer le globe', () => {
    const { controls } = createCameraRig(createSurface().surface)
    expect(controls.touches.ONE).toBe(TOUCH.ROTATE)
    expect(controls.touches.TWO).toBe(TOUCH.DOLLY_PAN)
    expect(controls.enablePan).toBe(false)
  })

  it('garde tous les gestes tactiles pour le globe', () => {
    const { surface } = createSurface()
    createCameraRig(surface)
    expect(surface.style.touchAction).toBe('none')
  })

  it('suit le doigt au toucher et garde la vitesse de la souris', () => {
    const { surface, press } = createSurface()
    const { controls } = createCameraRig(surface)
    press('touch')
    expect(controls.rotateSpeed).toBeLessThan(0.3)
    press('mouse')
    expect(controls.rotateSpeed).toBe(1)
    expect(controls.zoomSpeed).toBe(1)
  })
})
