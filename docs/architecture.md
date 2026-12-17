# Architecture

## Modules

```mermaid
flowchart LR
  main[main.ts] --> core
  main --> ui
  core --> layers
  experience --> layers
  experience --> core
  layers --> data
  layers --> globe
  core -. événements .-> bus((EventBus))
  ui -. événements .-> bus
  experience -. état .-> state((AppState))
  layers -. état .-> state
  ui -. état .-> state
  core --> shared
  globe --> shared
  layers --> shared
  ui --> shared
```

| Dossier       | Rôle                                                                |
| ------------- | ------------------------------------------------------------------- |
| `core/`       | Renderer, boucle unique, caméra, resize, cycle de vie (`app.ts`)    |
| `globe/`      | Repère commun de la planète : rayon, échelle du relief              |
| `layers/`     | Contrat `Layer`, `LayerMeta`, `LayerRegistry`, couches de données   |
| `experience/` | Les moments et leur enchaînement                                    |
| `ui/`         | DOM par-dessus le canvas                                            |
| `pipeline/`   | Hors de `src/` : scripts Python qui préparent les données           |
| `data/`       | Chargement et formats                                               |
| `shared/`     | Types, bus d'événements, état partagé (`Store`), thème, utilitaires |
| `vite/`       | Hors de `src/` : plugin qui écrit le thème dans `index.html`        |
| `scripts/`    | Hors de `src/` : génération de la tuile de grain                    |

Frontière : le rendu (`core`, `globe`, `layers`) ne touche jamais au DOM de l'UI, et `ui` ne touche jamais à Three.js. Ils ne se parlent que par `shared/` : `AppState` (des `Store` typés) pour ce qui a une valeur courante, `EventBus<AppEvents>` pour les faits ponctuels. Voir `docs/decisions/0004-etat-partage.md`.

## Flux de données

1. `data/` charge et décode un jeu de données.
2. Une couche (`Layer`) le transforme en objets Three.js (`load`, `attach`).
3. La boucle unique (`core/loop.ts`) appelle `update(time, delta)` sur chaque couche du registre.
4. Le rendu publie des événements (`renderer:ready`, `frame:stats`) ; l'UI les écoute.
5. L'UI écrit le niveau de la mer dans `AppState` ; la couche bathymétrique le lit à chaque image.

6. À l'entrée d'un moment, `experience/` publie les `credits` (libellé et `meta` de la couche) ; la fiche, le tampon et la mention de source les lisent.

## Interface

`ui/notebook.ts` compose l'écran et rend le conteneur du canvas, que `main.ts` remet à `createApp`. Un fichier par composant : `notebook-header`, `moment-tabs`, `globe-frame`, `tape`, `dive-log`, `nature-stamp`, `sea-level-note`, `depth-ruler`, `source-note`, `dive-drawer` (volet mobile). `compact-layout` signale le passage du seuil mobile, où la fiche et la source changent de place dans le DOM.

Le thème vit dans `shared/theme/tokens.ts` : constantes TS pour le rendu, variables CSS (`--color-*`, `--font-*`, `--text-*`, `--space-*`) pour l'UI. Voir `docs/decisions/0005-direction-visuelle.md`.

## Rendu du relief

Dans `layers/bathymetry/`, `terrain-material.ts` assemble une seule surface (relief et eau) à partir de trois fichiers : `terrain-ramps.ts` (altitude vers teinte), `contour-line.ts` (trait de rivage en TSL) et `shore-rules.ts` (ses réglages, sans Three.js, testés). Voir `docs/decisions/0006-rendu-globe-carnet.md`.

## Cycle de vie

`createApp` empile ses ressources dans une `DisposableStack` : renderer, contrôles, resize, registre, boucle. Il expose `layers` et `scene` : `experience/` y enregistre et y attache les couches. `app.dispose()` libère tout dans l'ordre inverse. Une couche suit `load` -> `attach` -> `update*` -> `dispose` (idempotent). Un moment charge ses couches à l'entrée et les libère à la sortie. En dev, le HMR appelle `dispose` avant de recharger.
