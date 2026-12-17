# Pipeline de données

Scripts Python hors ligne qui préparent les assets du globe. Python 3.13 et dépendances verrouillées par [uv](https://docs.astral.sh/uv/) (`uv.lock`).

## Carte d'altitude GEBCO

```sh
cd pipeline
uv run --locked build_bathymetry.py                # 4096 x 2048
uv run --locked build_bathymetry.py --width 2048   # variante plus légère
```

1. Lit la grille GEBCO_2026 (86400 x 43200, 15 secondes d'arc, surface de la glace) par OPeNDAP au CEDA, un point sur 5 dans chaque axe. Environ 600 Mo transférés au lieu de la grille complète de 7,5 Go, car DAP2 code chaque entier 16 bits sur 4 octets.
2. Réduit par moyenne de surface. Prendre un point isolé tous les 21 ferait du bruit sur les côtes et les fosses.
3. Écrit un `.bin` et un `.json` dans `src/data/bathymetry/`. Le script refuse d'écrire plus de 10 Mo.

Les bandes lues sont gardées dans `pipeline/.cache/` (ignoré par git) : supprimer ce dossier pour repartir de la source.

## Format

Entiers 16 bits signés, en mètres, lignes du sud au nord, colonnes depuis -180°. Un PNG 8 bits aurait des marches d'environ 75 m. Un PNG 16 bits pèse 10,27 Mo en 4096 x 2048 et le canvas du navigateur le ramène à 8 bits.

Encodage du `.bin`, sans perte : différence avec le voisin de gauche, zigzag (signe dans le bit faible), octets faibles puis octets forts, compression zlib. Le navigateur le décode avec `DecompressionStream('deflate')`. `heightsSha256` dans le JSON est l'empreinte des altitudes décodées.
