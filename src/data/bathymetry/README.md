# Carte d'altitude GEBCO 2026

`gebco-2026-4096x2048.bin` (8,2 Mo) et ses métadonnées `.json`. Altitudes du monde en mètres par rapport au niveau moyen de la mer, projection équirectangulaire. Produite par `pipeline/build_bathymetry.py` ; format décrit dans `pipeline/README.md`.

## Attribution

GEBCO Bathymetric Compilation Group 2026 (2026). The GEBCO_2026 Grid - a continuous terrain model for oceans and land at 15 arc-second intervals. doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa

https://doi.org/10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa

## Licence

« The GEBCO Grid is placed in the public domain and may be used free of charge. » L'usage vaut acceptation des conditions et avertissements publiés sur https://www.gebco.net/. Ne pas utiliser pour la navigation ni pour la sécurité en mer.

## Ce que cette carte est, et n'est pas

- **Un modèle, pas un relevé.** D'après la grille TID de GEBCO_2026 (échantillonnée un point sur 20 et pondérée par la surface), environ 30 % de la surface de l'océan vient de mesures directes et environ 54 % de profondeurs prédites par gravimétrie satellite. Le reste est interpolé ou de source mixte. D'où `nature: 'modeled'`.
- **Une moyenne.** Chaque point couvre environ 10 km à l'équateur. Les extrêmes sont adoucis : de -10 475 à 6 400 m ici, contre -10 930 à 8 627 m dans la grille d'origine.
- **La surface de la glace.** L'Antarctique et le Groenland montrent le dessus de la calotte, pas la roche.
