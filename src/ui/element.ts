import type { Disposable } from '@/shared/dispose'

/** Composant posé dans la page, dont l'appelant peut déplacer la racine. */
export interface MountedElement extends Disposable {
  readonly root: HTMLElement
}

/** Crée un élément avec sa classe et son texte éventuel. */
export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  node.className = className
  if (text !== undefined) node.textContent = text
  return node
}
