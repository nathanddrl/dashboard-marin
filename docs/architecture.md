# Architecture

## Modules

```mermaid
flowchart LR
  main[main.ts] --> core
  main --> ui
  core --> globe
  core --> layers
  experience --> layers
  experience --> core
  layers --> data
  core -. événements .-> bus((EventBus))
  ui -. événements .-> bus
  core --> shared
  globe --> shared
  layers --> shared
  ui --> shared
```

| Dossier       | Rôle                                                              |
| ------------- | ----------------------------------------------------------------- |
| `core/`       | Renderer, boucle unique, caméra, resize, cycle de vie (`app.ts`)  |
| `globe/`      | La planète                                                        |
| `layers/`     | Contrat `Layer`, `LayerMeta`, `LayerRegistry`, couches de données |
| `experience/` | Les moments et leur enchaînement                                  |
| `ui/`         | DOM par-dessus le canvas                                          |
| `data/`       | Chargement et formats                                             |
| `shared/`     | Types, bus d'événements, utilitaires                              |

Frontière : le rendu (`core`, `globe`, `layers`) ne touche jamais au DOM de l'UI, et `ui` ne touche jamais à Three.js. Ils ne se parlent que par `EventBus<AppEvents>` (`shared/`).

## Flux de données

1. `data/` charge et décode un jeu de données.
2. Une couche (`Layer`) le transforme en objets Three.js (`load`, `attach`).
3. La boucle unique (`core/loop.ts`) appelle `update(time, delta)` sur chaque couche du registre.
4. Le rendu publie des événements (`renderer:ready`, `frame:stats`) ; l'UI les écoute.

## Cycle de vie

`createApp` empile ses ressources dans une `DisposableStack` : renderer, resize, contrôles, globe, registre, boucle. `app.dispose()` libère tout dans l'ordre inverse. Une couche suit `load` -> `attach` -> `update*` -> `dispose` (idempotent). Un moment charge ses couches à l'entrée et les libère à la sortie. En dev, le HMR appelle `dispose` avant de recharger.
