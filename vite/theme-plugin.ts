import type { Plugin } from 'vite'
import { COLORS, toCssVariables } from '../src/shared/theme/tokens'

/**
 * Écrit les tokens du thème dans `index.html`, en dev comme au build : les variables existent
 * avant le premier script, donc sans flash, et sans seconde liste à tenir en CSS.
 */
export function themePlugin(): Plugin {
  return {
    name: 'carnet-theme',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { name: 'theme-color', content: COLORS.paper }, injectTo: 'head' },
      { tag: 'style', children: `:root{${toCssVariables()}}`, injectTo: 'head-prepend' },
    ],
  }
}
