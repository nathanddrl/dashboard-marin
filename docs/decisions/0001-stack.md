# 0001 : Stack

## Contexte

Site immersif centré sur un globe 3D, mené en solo avec un agent IA. Besoin de shaders puissants et d'une base lisible.

## Décision

- Vite + TypeScript strict, vanilla (pas de framework UI).
- Three.js via `three/webgpu` : `WebGPURenderer` (repli WebGL2 automatique) et TSL pour tous les shaders, pas de GLSL en chaîne.
- pnpm, versions exactes, Node épinglé (`.nvmrc` + `engines`), Vitest, ESLint flat + Prettier.
- TypeScript 6.0.3 et non 7 : typescript-eslint 8.76 exige `typescript <6.1`.
- Globe fait maison : ni globe.gl ni deck.gl.

## Conséquences

- `renderer.init()` est asynchrone ; le bootstrap l'attend.
- Les API WebGPU/TSL évoluent vite : vérifier via Context7 avant d'écrire du code Three.js.
- Bundle de l'ordre de 800 kB minifié (three/webgpu).
- Migrer vers TypeScript 7 quand typescript-eslint le supportera.
