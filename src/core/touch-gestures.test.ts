import { TOUCH } from 'three/webgpu'
import { describe, expect, it, vi } from 'vitest'
import { useCooperativeTouch } from '@/core/touch-gestures'

function setup() {
  let onMove: (event: TouchEvent) => void = () => undefined
  const domElement = {
    style: { touchAction: 'none' },
    addEventListener: vi.fn((_type: string, listener: (event: TouchEvent) => void) => {
      onMove = listener
    }),
    removeEventListener: vi.fn(),
  }
  const controls: Parameters<typeof useCooperativeTouch>[0] = {
    touches: { ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN },
  }
  const stop = useCooperativeTouch(controls, domElement as unknown as HTMLElement)
  const move = (fingers: number, cancelable = true) => {
    const preventDefault = vi.fn()
    onMove({ touches: { length: fingers }, cancelable, preventDefault } as unknown as TouchEvent)
    return preventDefault
  }
  return { controls, domElement, move, stop }
}

describe('useCooperativeTouch', () => {
  it('rend un doigt à la page et donne deux doigts au globe', () => {
    const { controls, domElement } = setup()
    expect(controls.touches).toEqual({ ONE: null, TWO: TOUCH.DOLLY_ROTATE })
    expect(domElement.style.touchAction).toBe('pan-y')
  })

  it('ne retient le geste natif qu’à partir de deux doigts', () => {
    const { move } = setup()
    expect(move(1)).not.toHaveBeenCalled()
    expect(move(2)).toHaveBeenCalledOnce()
    expect(move(2, false)).not.toHaveBeenCalled()
  })

  it('retire son écouteur à l’arrêt', () => {
    const { domElement, stop } = setup()
    stop()
    expect(domElement.removeEventListener).toHaveBeenCalledOnce()
  })
})
