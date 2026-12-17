import type { Disposable } from '@/shared/dispose'

/**
 * Un moment de l'expérience (vider l'océan, planète vivante, plongée).
 * Chaque moment active ses couches à l'entrée et les libère à la sortie.
 */
export interface Moment extends Disposable {
  readonly id: string
  enter(): Promise<void>
  exit(): Promise<void>
}
