# Dashboard Marin : règles pour les agents

À lire en début de session. Documentation en français ; code et identifiants en anglais.

## Projet

Globe 3D immersif sur les vraies données de l'océan. Priorité : l'effet visuel. Ton : passion de l'océan, conscience sans morale. Projet solo en vibe coding : l'utilisateur pilote par prompts. Si une consigne oblige à deviner, demander plutôt qu'inventer.

## Stack (actée)

Vite + TypeScript strict, vanilla. Three.js via `three/webgpu` (`WebGPURenderer`, repli WebGL2 automatique), shaders en TSL uniquement (pas de GLSL en chaîne). pnpm, versions exactes, Node épinglé (`.nvmrc`). Vitest, ESLint flat, Prettier. Pas de GSAP, Lenis, Theatre.js ni de lib de globe pour l'instant. Détails : `docs/decisions/0001-stack.md`.

## Architecture et frontières

Voir `docs/architecture.md`.

- `core/` renderer, boucle, caméra, resize, cycle de vie. `globe/` la planète. `layers/` couches de données. `experience/` les moments. `ui/` DOM. `data/` chargement et formats. `shared/` types et utilitaires.
- `pipeline/` (Python, uv) prépare les données hors ligne. Aucun asset de plus de 10 Mo sans accord.
- Le rendu ne touche jamais au DOM de l'UI, `ui/` ne touche jamais à Three.js. Seul canal : `shared/`, avec `AppState` (des `Store` typés) pour ce qui a une valeur courante et `EventBus<AppEvents>` pour les faits ponctuels (ADR 0004).
- Une seule boucle : `renderer.setAnimationLoop` dans `core/loop.ts`. Aucun `requestAnimationFrame` (ESLint l'interdit).
- Thème : couleurs, polices, tailles et espacements dans `src/shared/theme/tokens.ts`, en variables CSS pour l'UI et en constantes TS pour le rendu. Aucune couleur ailleurs, un test le vérifie.
- Tout ce qui alloue du GPU expose `dispose()`, idempotent. Aucune fuite au changement de moment.
- Fichiers courts, une responsabilité, exports nommés, pas de barrel, alias `@/`.

## Ajouter une couche

1. Créer `src/layers/<nom>/<nom>-layer.ts` implémentant `Layer` (`layers/layer.ts`).
2. Renseigner `meta` en entier : `source`, `license`, `attribution`, `updatedAt` (ISO), `nature` (`measured | modeled | predicted`). Ajouter `note` si une nuance manque (sources mêlées, lissage) et `measuredShare` si la part mesurée est connue. L'UI affiche ces champs, jamais un texte en dur.
3. Libérer géométries, matériaux et textures dans `dispose()`.
4. L'enregistrer via `LayerRegistry.register` depuis `experience/`. Ne jamais modifier `core/` pour une couche.
5. Ajouter un test sans GPU pour ce qui s'y prête.

## Règle d'honnêteté des données

Toute couche déclare sa provenance et sa nature. Une donnée modélisée ou prédite n'est jamais présentée comme mesurée. Pas de donnée inventée ni lissée sans le dire.

## Direction visuelle

Carnet de plongée : `docs/design/direction-visuelle.md`, ADR 0005.

- **Règle d'or : le DIY habille l'interface, jamais la donnée.** Globe, chiffres et légendes restent nets ; papier, ruban, tampons et annotations vivent autour et ne les recouvrent pas.
- **Le style ne fait jamais mentir la donnée** (ADR 0006) : pas de couleur, d'arc ni de ligne qui suggère une information absente. Pas d'effet en espace écran sur le globe ; la trame riso est réservée à l'interface.
- Deux encres seulement : bleu riso et orange bouée. Orange réservé aux tampons, repères, lignes et décor : sur le papier il ne fait que 2,7:1, donc jamais de texte orange porteur d'information. Ce que dit un tampon est aussi écrit en clair, à l'écran.
- Machine à écrire à 13 px minimum, manuscrit à 24 px minimum et toujours doublé d'un texte normal.
- Peu d'éléments collés par écran. Sur mobile, tout tient dans `100svh` sans défilement ; l'ordre du DOM est l'ordre vu, jamais de CSS `order` (ADR 0005).
- Ne pas poser `overflow`, `transform` ou `filter` sur un parent du canvas : la découpe doit pouvoir s'enlever.

## Conventions git

- Une branche par carte (`feat/c1-...`), PR, merge. Seule la carte C0 a commité sur `main`.
- Conventional Commits (`chore:`, `feat:`, `test:`, `ci:`, `docs:`), sujet en français à l'impératif, 72 caractères max, corps pour le pourquoi.
- Un commit par étape logique, chacun vert sur `pnpm check`.
- Aucune attribution IA (ni `Co-authored-by`, ni mention « Generated with ») dans commits, PR ou fichiers.
- Ne jamais créer de dépôt distant ni pousser sans demande. Pas de hooks git : la CI fait foi.

## Vérification

```sh
pnpm check   # typecheck + lint + test, avant chaque commit
pnpm build   # puis pnpm preview
```

Pour le visuel : `pnpm dev`, ouvrir avec Playwright, capturer en 1440 px et 375 px, lire la console (zéro erreur, zéro warning inexpliqué). Tester aussi `?webgl`.

## Skills et documentation

- `webgpu-threejs-tsl` avant tout code Three.js. S'il n'est pas installé, vérifier les API via Context7 (`/mrdoob/three.js`) ou https://threejs.org/docs/llms-full.txt. Les API WebGPU/TSL changent vite : ne rien inventer.
- `frontend-design` pour toute UI.
- `gsap-*` quand GSAP arrivera.

## Anti-patterns visuels

À éviter : gradients agressifs, icônes Lucide, fond blanc pur, arc-en-ciel, drop shadows systématiques, 3 feature cards alignées, emojis, liquid glass, tirets cadratins dans les textes, polices Inter / Geist / Space Grotesk par défaut, liseré coloré à gauche, bento grids, fenêtres terminal décoratives, puces en check mark, coins arrondis « soft » par défaut, duo violet / noir, orbes radiaux, dot grids, icônes sparkle, néon, pastels basiques. Piège propre au sujet : le « dashboard sci-fi bleu néon ». Un élément isolé reste possible s'il est justifié.
