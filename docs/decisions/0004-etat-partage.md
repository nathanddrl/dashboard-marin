# 0004 : État partagé entre rendu et UI

## Contexte

Le niveau de la mer est le premier état lu par le rendu et écrit par l'UI. L'ADR 0002 prévoyait de revoir le choix du bus seul à ce moment.

## Décision

Un petit `Store<T>` typé (`get`, `set`, `subscribe`) dans `shared/`, sans dépendance, à côté de l'`EventBus` :

- **Store** pour ce qui a une valeur courante : niveau de la mer, état de chargement, sources affichées. Regroupés dans `AppState` (`shared/app-state.ts`).
- **EventBus** pour les faits ponctuels : renderer prêt, statistiques d'image.

La couche charge 8 Mo après l'affichage de l'UI. Avec le bus seul, elle raterait la valeur courante, ou il faudrait réémettre l'état à la main. Le store borne aussi la valeur en un seul endroit (`clampSeaLevel`).

## Conséquences

- La couche lit `seaLevel.get()` dans `update()` : aucun abonnement à libérer côté rendu.
- `subscribe` appelle l'abonné tout de suite : l'UI n'a pas de cas particulier au montage.
- La frontière reste la même : `ui/` et le rendu ne s'appellent jamais, ils ne partagent que `shared/`.
- Curseur à course quadratique : les plateaux continentaux (0 à -200 m) occupent 13 % de la course au lieu de 2 %.
