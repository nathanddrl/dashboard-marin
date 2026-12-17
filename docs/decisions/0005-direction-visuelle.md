# 0005 : Direction visuelle « carnet de plongée »

## Contexte

L'interface de C1 était provisoire. La direction retenue est le carnet d'un plongeur, entre carte marine et zine en risographie. Spécification : `docs/design/direction-visuelle.md`, maquettes : `docs/design/ref/`.

## Décision

- **Règle d'or : le DIY habille l'interface, jamais la donnée.** Globe, chiffres et légendes restent nets. Papier, ruban et tampons vivent autour et ne recouvrent aucun chiffre.
- **Deux encres** : bleu riso et orange bouée. L'orange est réservé aux tampons, repères, lignes et décor (règle durcie en C3.2, voir Mesures).
- **Thème dans `shared/theme/tokens.ts`**, et non dans `ui/` : le rendu doit le lire et n'importe jamais `ui/`. Un plugin Vite (`vite/theme-plugin.ts`) écrit les variables CSS dans `index.html`. Un test refuse toute couleur ailleurs.
- **Polices auto-hébergées** par Fontsource, sous-ensemble latin. Bricolage Grotesque et Special Elite sont préchargées ; Reenie Beanie, décorative, ne l'est pas. Aucune n'a l'espace fine insécable : `displaySeaLevel` la remplace par une espace insécable.
- **Grain** : une tuile PNG de 30 ko (`scripts/build-grain.ts`) dans le fond du `body`, sans mélange de calques.
- **Canvas transparent** : le renderer n'a plus de couleur de fond.

## Découpe du globe

- Le globe remplit un disque de taille fixe et se zoome à l'intérieur. Le recul maximal est la position de départ : jamais de petit globe dans un rond vide.
- Mer vidée, la surface rentre jusqu'à 3,3 % du rayon. Le champ est calculé sur ce cas (`core/framing.ts`), donc environ 3 % du bord est rogné au niveau 0.
- **La découpe doit rester dissociable.** Au moment 3 (plongée), elle se décollera pour passer en plein écran, sans doute avec une transition en C3.3. Elle tient donc à la seule classe `globe__view--cutout`. Papier et rubans sont des frères du conteneur du canvas, et aucun parent ne doit recevoir `overflow`, `transform`, `filter` ou `clip-path`. `observeResize` suit déjà la taille du conteneur.

## Mobile : un seul écran

Révisé en C3.2 après essai sur téléphone. La première version faisait défiler la page et plaçait la règle avant la fiche avec CSS `order`. Un doigt sur le globe bloquait alors le défilement ; céder ce doigt à la page et tourner à deux doigts marchait, mais se déplacer devenait pénible.

Sous 960 px, l'écran se comporte comme une application de carte (`docs/captures/c3-2/mobile-volet.jpg`) :

- **Header compact, globe et règle tiennent dans `100svh`**, la hauteur avec les barres du navigateur affichées. La page ne défile pas. Le globe cède de la hauteur, jamais la règle. Téléphone couché : globe à gauche, règle et volet à droite.
- **La fiche et la source sont dans un volet** (`ui/dive-drawer.ts`) ouvert par un vrai bouton. Fermé, il montre « niveau · annotation ». Ouvert, il recouvre la règle et une partie du globe ; sur un écran court, c'est son contenu qui défile. Échap le ferme, et revenir à la règle au clavier aussi, puisqu'il la cache. Sans animation avant C3.3.
- **Gestes** : un doigt tourne, deux doigts zooment. La surface suit les doigts, de près comme de loin (`touchSpeeds` dans `core/framing.ts`) : 30 px de doigt déplacent l'image de 29 px, un pincement x2 grossit x2. La vitesse de la souris, environ quatre fois plus vive, est gardée.
- **L'ordre du DOM est l'ordre vu**, sans `order`. Au passage du seuil, `notebook.ts` déplace la fiche et la source dans le DOM : avant et après la règle sur bureau, dans le volet sur mobile. La règle ne bouge pas, pour ne pas perdre le focus.
- **L'annonce de l'annotation** aux lecteurs d'écran est posée près de la règle : dans un volet fermé, elle serait muette.

## Seuils de l'annotation

Calés sur les captures (`docs/captures/c3-1/seuils-annotation.jpg`) et sur la part du fond océanique découverte dans notre carte, pondérée par la surface :

| À partir de | Fond découvert | Phrase                               |
| ----------- | -------------- | ------------------------------------ |
| 0 m         | 0 %            | tout est encore sous l'eau           |
| -50 m       | 3 %            | les plateaux continentaux affleurent |
| -2 500 m    | 19 %           | les dorsales sortent de l'eau        |
| -6 000 m    | 99 %           | il ne reste que les fosses           |
| -10 475 m   | 100 %          | même les fosses sont à sec           |

À -2 000 m la dorsale atlantique est encore noyée ; ses crêtes percent à -2 500 m. La dernière phrase suit le point le plus bas de l'asset : en dessous, il n'y a plus d'eau à l'écran.

## Écarts avec la maquette

- Graduations à leur vraie profondeur, donc resserrées, au lieu de traits réguliers.
- Mention de source reprise de `meta.note` : « le reste est estimé par satellite » serait inexact.
- Pas de note sur « la dorsale, en orange » : elle ne l'est pas avant C3.2.

## Mesures

MacBook M4, curseur en mouvement continu pendant 5 s, build de production, densité 1 :

| Largeur | WebGPU               | WebGL2               |
| ------- | -------------------- | -------------------- |
| 1440 px | 60 FPS, pire 17,7 ms | 60 FPS, pire 17,7 ms |
| 375 px  | 60 FPS, pire 17,7 ms | 60 FPS, pire 17,7 ms |

Identique à C1. Avec et sans grain : aucune différence. Ces mesures sont plafonnées par l'écran : elles montrent que le budget est tenu, pas la marge restante.

Contrastes : bleu sur papier 6,5:1, graphite sur papier 12,2:1, graphite sur kraft 7,2:1. Orange sur papier **2,7:1** et non 3:1 comme l'estimait la spécification : un texte orange posé directement sur le papier ne passe pas le niveau AA, même en grand. L'orange ne porte donc jamais seul une information.

## Conséquences

- C3.2 remplace `GLOBE_COLORS` par la palette, C3.3 ajoute le mouvement.
- `LayerMeta` vit dans `shared/` et gagne `measuredShare`, optionnel.
