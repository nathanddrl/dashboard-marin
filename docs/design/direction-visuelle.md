# Direction visuelle : carnet de plongée

_Validée par Nathan le 17/12/2026 (décisions D10 et D11). Maquettes : [canvas](https://claude.ai/artifact/Sb4MgKSFQTU5u2PcdALX7o), sources dans `ref/`._

## Intention

Le carnet perso d'un plongeur qui aurait exploré toute la planète : données collées, annotées à la main, tamponnées. Entre la carte marine et un zine imprimé en risographie. Le globe reste net et moderne, le carnet l'habille.

**Règle d'or : le DIY habille l'interface, jamais la donnée.** Globe, chiffres et légendes restent nets et lisibles ; papier, ruban, tampons et annotations vivent autour.

## Palette (deux encres sur papier, comme une vraie impression riso)

| Rôle       | Nom           | Hex                          | Usage                                               |
| :--------- | :------------ | :--------------------------- | :-------------------------------------------------- |
| Fond       | Papier        | `#F2ECDF`                    | fond de page, avec grain                            |
| Fond fiche | Papier ligné  | `#FBF8F1` + lignes `#C9D6EA` | fiches de plongée                                   |
| Matière    | Kraft         | `#CDB48A`                    | papiers déchirés, onglet actif, règle               |
| Encre 1    | Bleu riso     | `#2F4FA0`                    | titres, annotations, trame, boutons                 |
| Encre 2    | Orange bouée  | `#F0642E`                    | tampons, repères, curseur, ce qui révèle (dorsales) |
| Photo      | Fond photo    | `#0F3341`                    | découpes « photo », eau profonde du globe           |
| Texte      | Graphite      | `#2B2A28`                    | texte courant                                       |
| Ruban      | Ruban adhésif | `rgba(233, 217, 166, 0.8)`   | bandes de scotch                                    |

Contrastes : bleu riso sur papier 6,5:1 (texte OK à toute taille). Orange bouée sur papier 2,7:1 : sous le seuil AA à toutes les tailles. Jamais de texte orange porteur d'information ; l'orange est réservé aux tampons, aux repères, aux lignes et au décor. Ce que dit un tampon est toujours écrit en clair et visible à côté.

## Typographie

| Rôle                | Police                           | Règle                                                                                         |
| :------------------ | :------------------------------- | :-------------------------------------------------------------------------------------------- |
| Titres              | Bricolage Grotesque, 800         | décalage riso : `text-shadow: 3px 2px 0 rgba(240,100,46,.55)` sur les grands titres seulement |
| Fiches, données, UI | Special Elite (machine à écrire) | ≥ 13 px                                                                                       |
| Annotations         | Reenie Beanie (manuscrite)       | ≥ 24 px, jamais seule porteuse d'une information indispensable                                |

Polices auto-hébergées (paquets Fontsource), pas de CDN Google Fonts.

## Matières

- **Grain papier** : texture de bruit en léger multiply sur tout le fond (tuile légère plutôt qu'un filtre SVG plein écran, pour la perf).
- **Papier déchiré** : `clip-path: polygon(...)` en dents irrégulières.
- **Ruban adhésif** : bandes translucides tournées de -15 à -30°.
- **Tampon** : cercle ou cadre orange, tourné d'environ -14°, opacité 0,85. Porte la nature de la donnée : MESURÉ, MODÉLISÉ, PRÉDIT.
- **Trame riso** : motif de points bleus (pas 7 px, rayon ~1,6 px) sur les découpes photo.
- **Fiche de plongée** : papier ligné, typo machine à écrire, légèrement tournée (±1 à 2°).

Garde-fou anti-scrapbook : deux encres seulement, peu d'éléments collés par écran.

## Composition de l'écran (moment 1, voir `Ecran.dc.html`)

- Header : wordmark « Dashboard Marin » (Bricolage, bleu, décalage riso) + « nom de travail » manuscrit ; onglets des trois moments à droite (actif en kraft, autres en pointillés).
- Centre : le globe, comme découpé et collé dans le carnet (liseré papier autour, deux bandes de ruban). Le rendu 3D reste net.
- Colonne droite : fiche de plongée (niveau de la mer en direct, source, part mesurée lue dans `meta.measuredShare`, annotation manuscrite qui change selon ce qui se découvre), tampon de nature de la donnée, règle de profondeur (curseur sur une règle kraft, repères 0, -200, -4 000, -11 000 m et graduations placés aux vraies profondeurs de la course quadratique, pas espacés régulièrement), mention de source lue dans `meta.note`.
- Annotation, cinq phrases : tout est encore sous l'eau ; les plateaux continentaux affleurent ; les dorsales sortent de l'eau ; il ne reste que les fosses ; même les fosses sont à sec (sous -10 475 m, point le plus bas de l'asset). Seuils calibrés en C3.1 sur la part du fond découverte.
- Mobile : un seul écran sans défilement. Header compact, globe, règle, puis la fiche et la source repliées dans un volet qui affiche « niveau · annotation » quand il est fermé. Le globe adapte sa taille à la hauteur.
- Le globe est découpé dans un disque de papier fixe ; on zoome à l'intérieur, zoom minimal = disque rempli. La découpe reste dissociable pour un futur plein écran (plongée).

_Correctifs du 17/12 (plan C3.1) : la maquette disait « le reste est estimé par satellite », inexact (≈ 54 % prédit par satellite, le reste interpolé ou mixte) ; ses graduations régulières mentaient sur la course quadratique. Après C3.1, la référence vivante est `docs/design/direction-visuelle.md` dans le dépôt._

## Mouvement (D11, voir `Mouvements.dc.html`)

- **Stop motion** : ~8 poses tenues par geste (`steps(1, end)` entre keyframes, ou ease par paliers GSAP), moins d'une seconde.
- **Gestes** : déchirer (changement de moment), plier (ouvrir / fermer une fiche ou un panneau), tamponner (une donnée s'affiche), coller (une découverte, une espèce).
- **Saccadé autour, fluide dedans** : globe, caméra et données restent fluides à 60 fps.
- **Court et rare** : seulement sur les vrais changements, jamais en boucle décorative.
- **Mouvement réduit** : avec `prefers-reduced-motion`, changement direct sans animation.
