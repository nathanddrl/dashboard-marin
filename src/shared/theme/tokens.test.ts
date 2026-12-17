import { describe, expect, it } from 'vitest'
import { COLORS, FONT_SIZES, toCssVariables } from '@/shared/theme/tokens'

/** Contraste WCAG entre deux couleurs hexadécimales. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const [r = 0, g = 0, blue = 0] = [1, 3, 5].map((start) => {
      const c = parseInt(hex.slice(start, start + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue
  }
  const [low = 0, high = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

describe('toCssVariables', () => {
  it('expose couleurs, polices et tailles en kebab-case', () => {
    const css = toCssVariables()
    expect(css).toContain(`--color-ink-blue:${COLORS.inkBlue}`)
    expect(css).toContain("--font-title:'Bricolage Grotesque'")
    expect(css).toContain('--text-body:15px')
    expect(css).toContain('--space-touch:44px')
  })
})

describe('contrastes', () => {
  it.each([
    ['graphite', 'paper'],
    ['graphite', 'sheet'],
    ['graphite', 'kraft'],
    ['inkBlue', 'paper'],
    ['inkBlue', 'sheet'],
  ] as const)('%s sur %s convient au texte courant', (ink, support) => {
    expect(contrast(COLORS[ink], COLORS[support])).toBeGreaterThanOrEqual(4.5)
  })

  it("n'atteint pas 4,5 pour l'orange, réservé aux grandes tailles", () => {
    expect(contrast(COLORS.inkOrange, COLORS.paper)).toBeLessThan(4.5)
  })
})

describe('tailles', () => {
  it('respecte les minimums de la machine à écrire et du manuscrit', () => {
    expect(FONT_SIZES.small).toBeGreaterThanOrEqual(13)
    expect(FONT_SIZES.hand).toBeGreaterThanOrEqual(24)
  })
})
