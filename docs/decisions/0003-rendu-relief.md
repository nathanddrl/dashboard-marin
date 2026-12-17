# 0003 : Rendu du relief et de l'eau

## Contexte

Le globe doit montrer le vrai relief de la Terre et laisser descendre la mer de 0 à -11 000 m, de façon fluide, en WebGPU comme en WebGL2.

## Décision

- **Données** : GEBCO_2026 en 4096 x 2048, entiers 16 bits en mètres (8,2 Mo compressés). Provenance et format : `src/data/bathymetry/README.md` et `pipeline/README.md`.
- **Texture** : deux canaux 16 bits flottants, altitude = rouge x 16 + vert. Exacte au mètre et filtrable partout. Un seul canal aurait des marches de 4 à 8 m en profondeur ; le float 32 bits n'est pas filtrable sur tous les GPU.
- **Eau : un masque dans le shader du terrain, pas de sphère d'eau.** Chaque sommet est placé à `max(altitude, niveau)` ; chaque pixel dont le fond est sous le niveau est peint en eau, plus sombre avec la profondeur. Il n'y a qu'une surface, donc pas de z-fighting possible, et la côte suit la résolution de la texture, pas celle du maillage.
- **Normales** : calculées par pixel depuis la carte (différences centrales), avec le resserrement des méridiens. Elles suivent l'exagération.
- **Géométrie** : sphère de 1024 x 512 segments, 525 825 sommets.
- **Exagération : x20 par défaut**, bornée de 1 à 60. À l'échelle réelle, 11 km font 0,17 % du rayon, moins d'un pixel. Comparaison à l'écran : à x10 les dorsales s'effacent, à x40 la silhouette se hérisse de pics peu crédibles.
- **Lumière** : elle suit la caméra à 40° de l'axe de vue, depuis le haut à gauche (`lightOffsetDeg`). À 0° elle écrase le relief. Fixe dans l'espace, elle laisserait la moitié du globe dans l'ombre.

## Mesures

MacBook M4, Chrome 159, 1440 x 900 à densité 2, relief seul (avant l'ajout de l'eau), sans plafond d'images :

| Segments    | WebGPU  | WebGL2 |
| ----------- | ------- | ------ |
| 8 (témoin)  | 962 FPS |        |
| 512 x 256   | 636 FPS |        |
| 1024 x 512  | 502 FPS | 94 FPS |
| 2048 x 1024 | 283 FPS |        |

Ces chiffres comptent les images demandées par le navigateur : ils servent à comparer, pas à mesurer le temps GPU. Version finale, avec l'eau et le plafond de l'écran, à densité 1 : 60 FPS tenus pendant 5 s de déplacement continu du curseur, pire image 17,7 ms, en WebGPU et WebGL2, à 1440 et 375 px. Ni LOD ni tuiles nécessaires à ce stade.

## Conséquences

- Pas de vraie transparence de l'eau. Une sphère dédiée pourra s'ajouter en C3 pour les reflets.
- Le niveau est uniforme : les bassins isolés (Méditerranée, mer Noire) se vident comme le reste, sans tenir compte des seuils.
- Les terres sous 0 m (mer Morte, Qattara, abords de la Caspienne) s'affichent en eau au niveau 0.
- Au plus fort zoom, la donnée (environ 10 km par point) devient la limite, pas le maillage. C2 y répondra avec des tuiles.
- Réglages de mise au point en dev : `?light=`, `?exaggeration=`, `?segments=`.
