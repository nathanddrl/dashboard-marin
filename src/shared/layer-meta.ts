export const DATA_NATURES = ['measured', 'modeled', 'predicted'] as const
export type DataNature = (typeof DATA_NATURES)[number]

/** Provenance obligatoire de toute couche : une couche sans ces champs ne compile pas. */
export interface LayerMeta {
  readonly source: string
  readonly license: string
  readonly attribution: string
  /** Date ISO 8601 de la dernière mise à jour des données. */
  readonly updatedAt: string
  readonly nature: DataNature
  /** Nuance que `nature` seule ne dit pas : sources mêlées, lissage, limites connues. */
  readonly note?: string
  /** Part du domaine couvert qui repose sur des mesures directes, de 0 à 1, si on la connaît. */
  readonly measuredShare?: number
}

const TEXT_FIELDS = ['source', 'license', 'attribution', 'updatedAt'] as const

/** Valide à l'exécution une meta venue de l'extérieur (JSON, manifeste). Lève une erreur claire. */
export function validateMeta(input: unknown): LayerMeta {
  if (typeof input !== 'object' || input === null) throw new Error('meta: objet attendu')
  const record = input as Record<string, unknown>
  for (const field of TEXT_FIELDS) {
    const value = record[field]
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`meta.${field}: chaîne non vide requise`)
    }
  }
  if (Number.isNaN(Date.parse(record['updatedAt'] as string))) {
    throw new Error('meta.updatedAt: date ISO 8601 requise')
  }
  if (!DATA_NATURES.includes(record['nature'] as DataNature)) {
    throw new Error(`meta.nature: ${DATA_NATURES.join(' | ')} requis`)
  }
  const note = record['note']
  if (note !== undefined && (typeof note !== 'string' || note.trim() === '')) {
    throw new Error('meta.note: chaîne non vide requise si présente')
  }
  const share = record['measuredShare']
  if (share !== undefined && !(typeof share === 'number' && share >= 0 && share <= 1)) {
    throw new Error('meta.measuredShare: nombre entre 0 et 1 requis si présent')
  }
  return input as LayerMeta
}
