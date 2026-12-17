import type { Disposable } from '@/shared/dispose'
import type { EventBus } from '@/shared/event-bus'
import type { AppEvents } from '@/shared/events'

/** Badge dev : backend actif et FPS. Écoute le bus, n'accède jamais au renderer. */
export function mountDevBadge(parent: HTMLElement, bus: EventBus<AppEvents>): Disposable {
  const el = document.createElement('div')
  el.setAttribute('data-testid', 'dev-badge')
  el.style.cssText =
    'position:fixed;left:12px;bottom:12px;padding:4px 8px;font:12px ui-monospace,monospace;' +
    'color:#c3c9cf;background:rgba(11,13,16,0.7);pointer-events:none'
  el.textContent = 'init…'
  parent.appendChild(el)

  let backend = '?'
  let fps = 0
  const render = (): void => {
    el.textContent = `${backend} · ${String(fps)} fps`
  }
  const offReady = bus.on('renderer:ready', (e) => {
    backend = e.backend
    render()
  })
  const offStats = bus.on('frame:stats', (e) => {
    fps = e.fps
    render()
  })
  return {
    dispose: () => {
      offReady()
      offStats()
      el.remove()
    },
  }
}
