# Changelog

Format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [Unreleased]

### Added

- Socle outillé : Vite, TypeScript strict, ESLint, Prettier, Vitest, CI GitHub Actions.
- Architecture en modules (`core`, `globe`, `layers`, `experience`, `ui`, `data`, `shared`).
- Contrat `Layer` avec `meta` de provenance obligatoire et registre de couches.
- Globe provisoire (sphère, matériau TSL) avec contrôle orbite, repli WebGL2 et badge dev.

### Changed

- Passage de Node 22 à Node 26 LTS (`.nvmrc`, `engines`, `@types/node`).
