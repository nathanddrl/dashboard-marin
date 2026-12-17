import type { Disposable } from '@/shared/dispose'

/** Seuil de l'écran unique. Les feuilles de style de `ui/` utilisent la même requête. */
const COMPACT_QUERY = '(width < 960px)'

/** Appelle `apply` tout de suite, puis à chaque passage du seuil. */
export function followCompactLayout(apply: (compact: boolean) => void): Disposable {
  const query = matchMedia(COMPACT_QUERY)
  const onChange = (): void => {
    apply(query.matches)
  }
  query.addEventListener('change', onChange)
  onChange()
  return {
    dispose: () => {
      query.removeEventListener('change', onChange)
    },
  }
}
