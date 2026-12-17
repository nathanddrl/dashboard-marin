import type { LayerMeta } from '@/shared/layer-meta'

export const BATHYMETRY_META: LayerMeta = {
  source: 'GEBCO 2026',
  license: 'Domaine public, conditions GEBCO (https://www.gebco.net/)',
  attribution:
    'GEBCO Bathymetric Compilation Group 2026 (2026). The GEBCO_2026 Grid - a continuous terrain model for oceans and land at 15 arc-second intervals. doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa',
  updatedAt: '2026-04-17',
  nature: 'modeled',
  measuredShare: 0.3,
  note:
    "Environ 30 % de la surface de l'océan repose sur des mesures directes et 54 % sur des profondeurs prédites par gravimétrie satellite ; le reste est interpolé ou mixte. " +
    'Altitudes moyennées sur environ 10 km, extrêmes adoucis (-10 475 à 6 400 m).',
}
