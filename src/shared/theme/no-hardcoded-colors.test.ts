import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const ROOT = new URL('../../../', import.meta.url)
const THEME = 'src/shared/theme/'
const COLOR =
  /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b0x[\da-f]{6}\b|\b(?:rgb|hsl|hwb|oklab|oklch|lab|lch)a?\(/gi

function findColors(text: string): string[] {
  return text.match(COLOR) ?? []
}

describe('couleurs', () => {
  it('reconnaît les notations à bannir', () => {
    expect(
      findColors('#fff #2f4fa0 #2f4fa0cc 0x0B0D10 rgb(1 2 3) rgba(1,2,3,1) oklch(0'),
    ).toHaveLength(7)
    expect(findColors('var(--color-paper) 0xff #sea-level-input color(x)')).toEqual([])
  })

  it('ne vit que dans le module de thème', () => {
    const sources = readdirSync(new URL('src/', ROOT), { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(?:ts|css)$/.test(file))
      .map((file) => `src/${file}`)
      .filter((file) => !file.startsWith(THEME))
    expect(sources.length).toBeGreaterThan(30)
    const offenders = [...sources, 'index.html'].flatMap((file) =>
      findColors(readFileSync(new URL(file, ROOT), 'utf8')).map((color) => `${file} : ${color}`),
    )
    expect(offenders).toEqual([])
  })
})
