import { TOUCH } from 'three/webgpu'
import { describe, expect, it, vi } from 'vitest'
import { createCameraRig } from '@/core/camera'

function createSurface() {
  const listeners = { addEventListener: vi.fn(), removeEventListener: vi.fn() }
  const surface = {
    ...listeners,
    style: { touchAction: '' },
    ownerDocument: listeners,
    getRootNode: () => listeners,
    clientHeight: 300,
  }
  return surface as unknown as HTMLElement
}

describe('createCameraRig', () => {
  it('tourne à un doigt et zoome à deux, sans déplacer le globe', () => {
    const { controls } = createCameraRig(createSurface())
    expect(controls.touches.ONE).toBe(TOUCH.ROTATE)
    expect(controls.touches.TWO).toBe(TOUCH.DOLLY_PAN)
    expect(controls.enablePan).toBe(false)
  })

  it('garde tous les gestes tactiles pour le globe', () => {
    const surface = createSurface()
    createCameraRig(surface)
    expect(surface.style.touchAction).toBe('none')
  })
})
