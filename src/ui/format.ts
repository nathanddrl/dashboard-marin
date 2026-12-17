const meters = new Intl.NumberFormat('fr-FR')

/** Niveau en mètres, forme lue par les lecteurs d'écran. */
export function formatSeaLevel(level: number): string {
  return `${meters.format(level)} m`
}

/** Même valeur pour l'œil : vrai signe moins, et une espace que les polices du carnet possèdent. */
export function displaySeaLevel(level: number): string {
  return formatSeaLevel(level).replace('-', '\u2212').replace(/\s/g, '\u00a0')
}
