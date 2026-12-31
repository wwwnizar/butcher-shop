# Règles frontend

La boutique et l'admin sont deux applications React séparées, avec la même structure et les mêmes règles.

```
src/
  main.tsx
  routes.tsx           toutes les routes au même endroit
  containers/          une page ou un layout par route
    ProductsPage/
  components/
    ui/                éléments génériques : Button, Input, Dialog
    products/          propres à un domaine : ProductCard, WeightPicker
  hooks/               logique avec state, réutilisée
  api/                 tous les échanges avec le serveur et les types de données
  lib/                 fonctions simples, comme le formatage des euros et des kilos
```

## Où vit chaque chose ?

| Si la chose | Sa place |
| --- | --- |
| Est liée à une URL, ou récupère et assemble les données d'une page | `containers/` |
| Affiche un élément métier et le reçoit en props | `components/<domain>/` |
| Est une forme générique utilisable dans tout projet | `components/ui/` |
| Est une logique avec state ou effect, réutilisée | `hooks/` |
| Est une requête vers l'API | `api/` |
| Est une fonction sans React | `lib/` |

**Boutique ou admin ?** Ce qu'utilise le client va dans `store`, ce avec quoi le boucher gère va dans `admin`. Si la fonctionnalité concerne les deux, chacune a ses écrans. Les deux applications ne partagent actuellement aucun code. Si un même component se répète dans les deux avec le même comportement, le déplacer vers un endroit commun est une tâche à part.

## Containers et components

1. **Le container** est le grand composant de la route : il récupère les données, détient le state de la page et assemble les components. Peu de détails de présentation.
2. **Le component** reçoit des props et prévient son parent par des callbacks comme `onWeightChange`. Il n'appelle pas l'API et ignore sur quelle page il se trouve.
3. L'UI ne s'écrit pas dans un seul fichier. Toute partie avec sa propre responsabilité, son propre state, ou répétée, devient un component.
4. Mais on ne découpe pas pour autant une petite chose qui n'a pas de sens seule.

## Routes

- On utilise React Router avec `createBrowserRouter` ; le `loader` récupère les données de la page et l'`action` envoie le formulaire.
- Le `loader` et l'`action` vont dans un fichier `.ts` à côté du container, et le hook d'un Context dans un fichier distinct du Provider. La règle de lint `react/only-export-components` les refuse avec le composant.
- Chaque route a un écran d'erreur, et un path inconnu mène à une page « Page introuvable ».
- Ce qui peut se partager par un lien, comme la catégorie et le filtre, vit dans l'URL.
- Les pages de l'admin vérifient `GET /api/auth/me` avant l'affichage. C'est pour le confort d'usage ; la protection est sur le serveur.

## State

1. Le state vit dans le parent commun le plus proche de ceux qui en ont besoin, pas plus haut.
2. Ce qui peut se calculer à partir de props ou d'un autre state ne se stocke pas. Par exemple, le total du panier se calcule à l'affichage.
3. `useEffect` sert uniquement à se connecter à quelque chose hors de React, et nettoie toujours derrière lui. Interdit pour calculer une valeur ou réagir à un clic.
4. Les components et les hooks sont purs, les hooks s'appellent seulement au début du composant, et le state ne se modifie pas directement.
5. La `key` d'une liste est l'id de l'élément.
6. Le Context est réservé à ce dont toute l'application a besoin, comme le panier et l'utilisateur courant.

Référence : [Rules of React](https://react.dev/reference/rules).

## Apparence et expérience utilisateur

- **Mobile d'abord :** la conception part d'une largeur de 360 px, puis s'élargit.
- **Sens de lecture LTR :** `lang="fr"`. On préfère les propriétés logiques (`margin-inline-start` et semblables) à `left` et `right`.
- **Français uniquement ([T17](tasks/T17-francais-france.md)) :** tout texte d'interface est en français, sans sélecteur de langue. Formats `fr-FR`, fuseau `Europe/Paris`, devise euro.
- **CSS Modules** à côté de chaque component ; les couleurs et les espacements sont des variables dans `index.css`.
- Chaque écran avec des données a 4 états : chargement, vide, erreur et succès.
- Le bouton est désactivé pendant l'envoi pour que la commande ne parte pas deux fois.
- Tout élément cliquable mesure au moins 44 px, fonctionne au clavier et a un nom compréhensible par un lecteur d'écran.
- L'argent et les poids s'affichent en euros et en kilos via les fonctions de `lib/` ; le stockage et les calculs se font en centimes et en grammes.
