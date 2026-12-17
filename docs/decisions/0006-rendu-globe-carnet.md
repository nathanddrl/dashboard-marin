# 0006 : Rendu du globe dans la direction « carnet de plongée »

## Contexte

C3.1 a habillé l'interface, le globe gardait les gris provisoires de C1. C3.2 lui donne les matières du carnet, sous une contrainte : **le style ne fait jamais mentir la donnée**. Aucune couleur, aucune ligne ne suggère une information que la carte n'a pas.

Captures : `docs/captures/c3-2/`.

## Décision

| Élément        | Rendu                                                                                                             |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| Terres         | kraft `#CDB48A` en plaine, papier `#F2ECDF` à partir de 4 500 m                                                   |
| Fond découvert | encre bleue diluée et réchauffée, de `#D4DDE2` près de 0 m à `#98A8B8` vers -7 000 m                              |
| Eau            | `#35697E` en surface, fond photo `#0F3341` à partir de 6 500 m d'eau                                              |
| Rivage         | trait orange fin, d'épaisseur constante à l'écran, sur les côtes franches                                         |
| Lumière        | continue, à 40° de l'axe de vue, intensité pi : une surface mate face à la lumière rend la teinte exacte du thème |

Toutes les teintes sont dans `GLOBE_COLORS`, les dégradés dans `terrain-ramps.ts`, les réglages du trait dans `shore-rules.ts`.

### Le trait de rivage

Trois versions ont été nécessaires (`rivage-avant-apres.jpg`) :

1. **Extrapoler la pente** autour du pixel dessinait un faux rivage au large, au rebord des plateaux. Les altitudes voisines sont donc sondées.
2. **Suivre tout passage du niveau** entourait chaque petit relief des dorsales : des confettis orange à -4 000 m.
3. **Lisser la carte** retire les confettis mais décale le trait : à -200 m, il quittait la vraie côte.

Version retenue : le trait suit la côte réelle, sur une carte lissée d'un seul niveau de mip. On compte ensuite les passages entre terre et eau sur trois cercles autour du pixel (4, 8 et 14 px) : 2 devant une côte franche, 0 autour d'un îlot, 4 ou plus dans un relief émietté. Le trait n'est gardé que si la côte est franche aux trois échelles.

Conséquence assumée : les petites îles et les bords de dorsales n'ont pas de trait. Le changement de teinte les montre toujours.

## Options écartées

- **Eau `#0F3341` dès la surface**, la consigne de départ (`ecarte-eau-sombre.jpg`) : une fois éclairée, elle rend presque noir et la dorsale noyée disparaît à 0 m. La teinte est gardée pour les grands fonds.
- **Fond découvert gris papier** (`ecarte-fond-gris-isobathes.jpg`) : trop proche du kraft, les plateaux découverts à -200 m se distinguent mal des terres.
- **Isobathes tous les 1 000 m** (même capture) : presque invisibles globe entier, griffonnées sur les dorsales une fois zoomé. Elles brouillent le relief sans rien apprendre.
- **Ombrage en trois paliers** (`ecarte-trame-paliers.jpg`) : il trace sur l'océan de grands arcs qui ressemblent à de vraies limites et aplatit les dorsales. C'est contraire à la règle ci-dessus.
- **Trame de points sur l'eau** (même capture) : calculée à l'écran, elle décroche du globe quand il tourne, et elle vire l'eau au bleu riso. La trame reste réservée à l'interface (découpes photo).

## Les stries de l'Atlantique sont de la donnée

De fines lignes est-ouest se voient dans l'eau et sur les dorsales. Elles ressemblent à un artefact ; chaque étape a été contrôlée :

| Étape                | Contrôle                                                                 | Résultat                                                            |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Décodage             | asset comparé à la moyenne recalculée depuis la source                   | écart nul                                                           |
| Sous-échantillonnage | fenêtre de 10° x 10° (45 à 55° N, 35 à 25° O) relue en pleine résolution | écart moyen 2,6 m, détail corrélé à 0,9995, même anisotropie (1,27) |
| Rééchantillonnage    | rugosité des lignes selon leur position dans la grille source            | aucun lien (0,01)                                                   |
| Rendu                | image comparée à une projection indépendante calculée sur le processeur  | corrélation 0,97, identique en WebGPU et WebGL2                     |

L'orientation, perpendiculaire à la dorsale, est celle des zones de fracture de l'Atlantique. Les effacer retirerait du vrai relief : elles restent. Seul le trait orange, qui les soulignait, a été corrigé. Ce contrôle dit que nous rendons fidèlement GEBCO, pas que chaque ride est mesurée : environ 54 % des fonds y sont prédits par gravimétrie.

## Mesures

MacBook M4, curseur en mouvement continu, densité 2, serveur de dev. Plafonné par l'écran, pendant 5 s :

| Largeur | WebGPU               | WebGL2               |
| ------- | -------------------- | -------------------- |
| 1440 px | 60 FPS, pire 17,7 ms | 60 FPS, pire 17,7 ms |
| 375 px  | 60 FPS, pire 17,7 ms | 60 FPS, pire 17,6 ms |

Sans plafond, à 1440 px, avec le même protocole sur `main` et sur cette carte :

| Version | WebGPU         | WebGL2  |
| ------- | -------------- | ------- |
| `main`  | 574 à 591 im/s | 678     |
| C3.2    | 387 à 395 im/s | 563-567 |

Ces chiffres ne sont pas comparables à ceux de C1 (protocole différent). Sans plafond, le navigateur se fige parfois, sur `main` aussi (une mesure WebGL2 de `main` a été écartée pour cela). Les cercles du rivage ne sont calculés que là où un trait existe ; sinon WebGPU tombait à 129 im/s.

Contrastes du trait orange : 4,2:1 sur l'eau profonde, 1,9:1 sur l'eau de surface, 2,3:1 sur le fond clair, 1,6:1 sur le kraft. Il double toujours un changement de teinte et ne porte jamais seul l'information. Eau de surface contre kraft : 3:1 ; contre fond découvert clair : 4,4:1, profond : 2,5:1.

## Conséquences

- Les terres sous 0 m (mer Morte, Caspienne) prennent la teinte du fond découvert : la couleur dit « sous le niveau actuel de la mer », pas « ancien océan ».
- Un nouveau style de rendu passe par `GLOBE_COLORS` et se juge sur captures, aux deux zooms.
