type Listener<T> = (value: T) => void

/**
 * État partagé minimal : une valeur toujours lisible et ses abonnés. Pour ce qui a une valeur
 * courante (niveau de la mer). Les faits ponctuels passent par `EventBus`.
 */
export class Store<T> {
  private value: T
  private readonly listeners = new Set<Listener<T>>()
  private readonly normalize: (value: T) => T

  constructor(initial: T, normalize: (value: T) => T = (value) => value) {
    this.normalize = normalize
    this.value = normalize(initial)
  }

  get(): T {
    return this.value
  }

  set(next: T): void {
    const value = this.normalize(next)
    if (Object.is(value, this.value)) return
    this.value = value
    for (const listener of [...this.listeners]) listener(value)
  }

  /** Appelle tout de suite l'abonné avec la valeur courante. Retourne le désabonnement. */
  subscribe(listener: Listener<T>): () => void {
    this.listeners.add(listener)
    listener(this.value)
    return () => {
      this.listeners.delete(listener)
    }
  }
}
