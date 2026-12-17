import { createApp } from '@/core/app'
import { EventBus } from '@/shared/event-bus'
import type { AppEvents } from '@/shared/events'
import { mountDevBadge } from '@/ui/dev-badge'

const bus = new EventBus<AppEvents>()
const forceWebGL = new URLSearchParams(location.search).has('webgl')

const badge = import.meta.env.DEV ? mountDevBadge(document.body, bus) : undefined
const app = await createApp(document.body, bus, { forceWebGL })

import.meta.hot?.dispose(() => {
  app.dispose()
  badge?.dispose()
  bus.clear()
})
