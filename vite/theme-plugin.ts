import type { HtmlTagDescriptor, Plugin } from 'vite'
import { COLORS, toCssVariables } from '../src/shared/theme/tokens.ts'

/** Polices lisibles dès le premier écran. Reenie Beanie, décorative, attend son tour. */
const PRELOADED_FONTS = /(?:bricolage-grotesque|special-elite)-latin-\d+-normal-[^/]+\.woff2$/

/**
 * Écrit les tokens du thème dans `index.html`, en dev comme au build : les variables existent
 * avant le premier script, donc sans flash, et sans seconde liste à tenir en CSS.
 * Au build, précharge aussi les polices du premier écran, dont le nom porte une empreinte.
 */
export function themePlugin(): Plugin {
  let base = '/'
  return {
    name: 'carnet-theme',
    configResolved: (config) => {
      base = config.base
    },
    transformIndexHtml: (_html, { bundle }) => [
      { tag: 'meta', attrs: { name: 'theme-color', content: COLORS.paper }, injectTo: 'head' },
      { tag: 'style', children: `:root{${toCssVariables()}}`, injectTo: 'head' },
      ...Object.keys(bundle ?? {})
        .filter((file) => PRELOADED_FONTS.test(file))
        .map((file): HtmlTagDescriptor => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            href: base + file,
            as: 'font',
            type: 'font/woff2',
            crossorigin: true,
          },
          injectTo: 'head',
        })),
    ],
  }
}
