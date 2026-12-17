# 0001 : Stack

## Contexte

Site immersif centré sur un globe 3D, mené en solo avec un agent IA. Besoin de shaders puissants et d'une base lisible.

## Décision

- Vite + TypeScript strict, vanilla (pas de framework UI).
- Three.js via `three/webgpu` : `WebGPURenderer` (repli WebGL2 automatique) et TSL pour tous les shaders, pas de GLSL en chaîne.
- pnpm, versions exactes, Node épinglé (`.nvmrc` + `engines`), Vitest, ESLint flat + Prettier.
- Node 26 LTS (26.15.0, `engines` `>=26 <27`). Le socle C0 était en Node 22, dont la fin de vie est le 30 avril 2027 ; Node 26 est LTS depuis le 28 octobre 2026 et maintenu jusqu'au 30 avril 2029. Autant partir sur la bonne version au démarrage.
- TypeScript 6.0.3 et non 7 : typescript-eslint 8.76 exige `typescript <6.1`.
- Globe fait maison : ni globe.gl ni deck.gl.

## Conséquences

- Corepack n'est plus livré avec Node 26 : l'installer à part pour obtenir pnpm (voir `README.md`).
- `renderer.init()` est asynchrone ; le bootstrap l'attend.
- Les API WebGPU/TSL évoluent vite : vérifier via Context7 avant d'écrire du code Three.js.
- Bundle de l'ordre de 800 kB minifié (three/webgpu).
- Migrer vers TypeScript 7 quand typescript-eslint le supportera.
