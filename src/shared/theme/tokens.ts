/**
 * Source unique de la direction visuelle (docs/design/direction-visuelle.md).
 * L'UI lit ces valeurs en variables CSS, le rendu en constantes TS. Aucune couleur ailleurs.
 */
export const COLORS = {
  paper: '#f2ecdf',
  sheet: '#fbf8f1',
  sheetLine: '#c9d6ea',
  kraft: '#cdb48a',
  /** Encre 1, bleu riso : titres, annotations, focus. */
  inkBlue: '#2f4fa0',
  /** Encre 2, orange bouée : tampons, repères, lignes et décor, jamais un texte à lire. */
  inkOrange: '#f0642e',
  /** Décalage d'impression des grands titres. */
  inkOrangeOffset: 'rgb(240 100 46 / 0.55)',
  photo: '#0f3341',
  graphite: '#2b2a28',
  tape: 'rgb(233 217 166 / 0.8)',
} as const

/**
 * Couleurs du globe : les matières du carnet, plus quelques teintes intermédiaires.
 * Choix et captures : docs/decisions/0006-rendu-globe-carnet.md.
 */
export const GLOBE_COLORS = {
  light: '#ffffff',
  landLow: COLORS.kraft,
  landHigh: COLORS.paper,
  seabedShallow: '#d4dde2',
  seabedDeep: '#98a8b8',
  waterShallow: '#35697e',
  waterDeep: COLORS.photo,
  shoreline: COLORS.inkOrange,
} as const

export const FONTS = {
  title: "'Bricolage Grotesque', sans-serif",
  body: "'Special Elite', 'Courier New', monospace",
  hand: "'Reenie Beanie', cursive",
} as const

/** Tailles en px. Machine à écrire : 13 au minimum. Manuscrit : 24 au minimum. */
export const FONT_SIZES = {
  small: 13,
  body: 15,
  heading: 22,
  hand: 27,
  title: 34,
} as const

export const SPACING = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 40,
  /** Plus petite cible utilisable au doigt. */
  touch: 44,
} as const

const kebab = (name: string): string => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

/** Tokens de l'UI en déclarations CSS : `--color-ink-blue`, `--font-title`, `--space-m`... */
export function toCssVariables(): string {
  const groups: [string, Record<string, string | number>][] = [
    ['color', COLORS],
    ['font', FONTS],
    ['text', FONT_SIZES],
    ['space', SPACING],
  ]
  return groups
    .flatMap(([prefix, tokens]) =>
      Object.entries(tokens).map(
        ([name, value]) =>
          `--${prefix}-${kebab(name)}:${typeof value === 'number' ? `${String(value)}px` : value}`,
      ),
    )
    .join(';')
}
