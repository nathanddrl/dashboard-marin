import { describe, expect, it } from 'vitest'
import { validateMeta, type LayerMeta } from '@/shared/layer-meta'

const valid: LayerMeta = {
  source: 'GEBCO',
  license: 'CC0',
  attribution: 'GEBCO Compilation Group',
  updatedAt: '2025-06-01',
  nature: 'measured',
}

describe('validateMeta', () => {
  it('accepte une meta complète', () => {
    expect(validateMeta(valid)).toEqual(valid)
  })

  it('refuse une valeur non objet', () => {
    expect(() => validateMeta(null)).toThrow('objet attendu')
    expect(() => validateMeta('x')).toThrow('objet attendu')
  })

  it.each(['source', 'license', 'attribution', 'updatedAt'] as const)(
    'refuse %s absent ou vide',
    (field) => {
      expect(() => validateMeta({ ...valid, [field]: undefined })).toThrow(`meta.${field}`)
      expect(() => validateMeta({ ...valid, [field]: '  ' })).toThrow(`meta.${field}`)
    },
  )

  it('refuse une date invalide', () => {
    expect(() => validateMeta({ ...valid, updatedAt: 'hier' })).toThrow('ISO 8601')
  })

  it('refuse une nature inconnue', () => {
    expect(() => validateMeta({ ...valid, nature: 'guessed' })).toThrow('meta.nature')
  })

  it('accepte une note et refuse une note vide ou non textuelle', () => {
    expect(validateMeta({ ...valid, note: 'lissée' }).note).toBe('lissée')
    expect(() => validateMeta({ ...valid, note: ' ' })).toThrow('meta.note')
    expect(() => validateMeta({ ...valid, note: 3 })).toThrow('meta.note')
  })

  it('accepte une part mesurée entre 0 et 1, et rien d’autre', () => {
    expect(validateMeta({ ...valid, measuredShare: 0.3 }).measuredShare).toBe(0.3)
    expect(validateMeta({ ...valid, measuredShare: 0 }).measuredShare).toBe(0)
    for (const measuredShare of [-0.1, 1.1, 30, NaN, '0.3']) {
      expect(() => validateMeta({ ...valid, measuredShare })).toThrow('meta.measuredShare')
    }
  })
})
