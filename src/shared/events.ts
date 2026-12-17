export type Backend = 'webgpu' | 'webgl2'

/** Événements échangés entre le rendu et l'UI. */
export interface AppEvents {
  'renderer:ready': { backend: Backend }
  'frame:stats': { fps: number }
}
