import '@/ui/base.css'
import { createApp } from '@/core/app'
import { DrainOcean } from '@/experience/drain-ocean'
import { createAppState } from '@/shared/app-state'
import { readDebugOptions } from '@/shared/debug-options'
import { EventBus } from '@/shared/event-bus'
import type { AppEvents } from '@/shared/events'
import { mountDevBadge } from '@/ui/dev-badge'
import { mountSeaLevelControl } from '@/ui/sea-level-control'

const bus = new EventBus<AppEvents>()
const state = createAppState()
const debug = readDebugOptions(location.search, import.meta.env.DEV)

const badge = import.meta.env.DEV ? mountDevBadge(document.body, bus) : undefined
const control = mountSeaLevelControl(document.body, state)
const app = await createApp(document.body, bus, debug)
const moment = new DrainOcean(app, state, debug)

import.meta.hot?.dispose(() => {
  moment.dispose()
  app.dispose()
  control.dispose()
  badge?.dispose()
  bus.clear()
})

await moment.enter()
