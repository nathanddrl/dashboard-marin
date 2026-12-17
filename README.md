# Dashboard Marin

Un globe 3D immersif qui met en scène les vraies données de l'océan.
On vide la mer pour voir le relief caché, on regarde la planète respirer, puis on plonge vers les espèces.
Le visuel passe avant l'utilité ; les données restent honnêtes (source, licence, nature affichées).

Nom de travail. État : carte C3.1, relief GEBCO, niveau de la mer réglable et interface « carnet de plongée ».

## Prérequis

- Node 26 LTS (voir `.nvmrc`), par exemple `nvm install` puis `nvm use`
- pnpm 11 via Corepack, qui n'est plus livré avec Node 26 : `npm install -g corepack` puis `corepack enable`
- Un navigateur WebGPU (Chrome, Edge, Safari récent). Sinon le rendu retombe seul en WebGL2.

## Lancement

```sh
pnpm install
pnpm dev
```

`?webgl` dans l'URL force le repli WebGL2. En dev, un badge affiche le backend actif et les FPS.

## Scripts

| Script           | Rôle                                   |
| ---------------- | -------------------------------------- |
| `pnpm dev`       | Serveur de développement Vite          |
| `pnpm build`     | Typecheck puis build de production     |
| `pnpm preview`   | Sert le build                          |
| `pnpm typecheck` | `tsc --noEmit`                         |
| `pnpm lint`      | ESLint (flat config)                   |
| `pnpm format`    | Prettier                               |
| `pnpm test`      | Vitest                                 |
| `pnpm check`     | typecheck + lint + test (avant commit) |

Documentation : `docs/architecture.md`, `docs/decisions/`, `docs/roadmap.md`. Agents IA : lire `CLAUDE.md`.
