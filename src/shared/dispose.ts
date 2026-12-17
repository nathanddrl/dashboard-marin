export interface Disposable {
  dispose(): void
}

/** Regroupe des ressources et les libère toutes, dans l'ordre inverse de l'ajout. */
export class DisposableStack implements Disposable {
  private items: Disposable[] = []

  add<T extends Disposable>(item: T): T {
    this.items.push(item)
    return item
  }

  dispose(): void {
    const items = this.items
    this.items = []
    for (const item of items.reverse()) item.dispose()
  }
}
