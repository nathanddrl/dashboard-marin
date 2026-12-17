# 0002 : Architecture en couches enfichables

## Contexte

Trois moments et une dizaine de couches de données sont prévus. Le cœur ne doit pas changer à chaque ajout, et les données doivent rester honnêtes.

## Décision

- Dossiers stricts : `core`, `globe`, `layers`, `experience`, `ui`, `data`, `shared`.
- Un contrat `Layer` unique (`id`, `meta`, `load`, `attach`, `update`, `setVisible`, `dispose`).
- `LayerMeta` oblige `source`, `license`, `attribution`, `updatedAt`, `nature` (`measured | modeled | predicted`). Typé à la compilation, revalidé à l'exécution par `validateMeta` pour les métadonnées venues de JSON.
- Rendu et UI communiquent uniquement par un `EventBus` typé.
- Une seule boucle (`setAnimationLoop`), interdiction de `requestAnimationFrame` (règle ESLint).
- Libération des ressources via `Disposable` / `DisposableStack`.

## Conséquences

- Ajouter une couche = un fichier dans `layers/` et un `register`, sans toucher au cœur.
- Chaque ressource GPU doit exposer `dispose()`.
- Un bus plutôt qu'un store : à revoir si l'UI a besoin d'un état partagé lisible.
