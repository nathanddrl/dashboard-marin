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
- Direction visuelle « carnet de plongée » : thème en source unique, polices auto-hébergées, papier à grain.
- Écran d'accueil : header, onglets des moments, globe découpé, fiche de plongée, tampon de nature, règle de profondeur, annotation qui suit le niveau de la mer.
- Champ optionnel `measuredShare` dans `LayerMeta`.
- Test qui refuse toute couleur hors du thème.
- Ligne de rivage orange, d'épaisseur constante, sur les côtes franches.
- Teinte propre au fond que la mer a découvert.
- Volet mobile qui contient la fiche de plongée et la source.
- Nature de la donnée écrite en clair dans la fiche de plongée.

### Changed

- Passage de Node 22 à Node 26 LTS (`.nvmrc`, `engines`, `@types/node`).
- La lumière suit la caméra, à 40° de l'axe de vue.
- Le canvas est transparent et le globe remplit sa découpe ; le recul s'arrête à ce cadrage.
- Le curseur du niveau de la mer devient une règle graduée, au comportement inchangé.
- `LayerMeta` passe de `layers/` à `shared/`.
- Le globe prend les matières du carnet : terres kraft et papier, eau du fond photo.

### Fixed

- Sur mobile, un doigt posé sur le globe ne bloque plus le défilement : tout tient dans un seul écran.
- La rotation du globe ralentit quand on zoome : un même geste déplace l'image d'autant.

### Removed

- Globe provisoire et sa rotation automatique.
