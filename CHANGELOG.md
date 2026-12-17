# Changelog

Format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [Unreleased]

### Added

- Socle outillé : Vite, TypeScript strict, ESLint, Prettier, Vitest, CI GitHub Actions.
- Architecture en modules (`core`, `globe`, `layers`, `experience`, `ui`, `data`, `shared`).
- Contrat `Layer` avec `meta` de provenance obligatoire et registre de couches.
- Globe provisoire (sphère, matériau TSL) avec contrôle orbite, repli WebGL2 et badge dev.
- Relief mondial GEBCO 2026, terres et fonds marins, avec exagération réglable.
- Effet « vider l'océan » : curseur du niveau de la mer de 0 à -11 000 m, au clavier et au doigt.
- Mention de la source des données à l'écran, lue depuis la meta de la couche.
- Pipeline Python reproductible pour la carte d'altitude (`pipeline/`).
- Champ optionnel `note` dans `LayerMeta`.
- `Store` typé et `AppState` pour l'état partagé entre rendu et UI.

### Changed

- Passage de Node 22 à Node 26 LTS (`.nvmrc`, `engines`, `@types/node`).
- La lumière suit la caméra, à 40° de l'axe de vue.

### Removed

- Globe provisoire et sa rotation automatique.
