---
name: implement-task
description: Implémenter une tâche planifiée de docs/tasks dans la boucherie Kilo et Quart, en respectant ses couches backend et sa structure frontend, et la passer à Implemented. À utiliser dès que l'utilisateur demande de commencer, construire, coder, continuer ou corriger une tâche planifiée, par exemple « implémente T01 », « commence la tâche », « continue la tâche ». Si la tâche n'a pas encore de fichier, utilise d'abord plan-new-task.
argument-hint: "[numéro de tâche, par ex. T01]"
---

# Implémenter une tâche

Implémente la tâche écrite, sans plus, selon les règles du projet. La tâche : $ARGUMENTS

Sans numéro, prends la tâche In Progress, puis la première tâche To Do de `docs/tasks/README.md`, et dis laquelle tu as choisie.

## 1. Avant le code

1. Lis tout le fichier de la tâche et les spécifications qu'il cite.
2. Arrête-toi et explique pourquoi si : une question métier est sans réponse, une tâche dont elle dépend n'est pas encore publiée, ou le plan ne correspond plus au code actuel.
3. Pars d'un `main` à jour et crée la branche indiquée dans la tâche, ou continue-la si elle existe. Si elle a déjà été mergée et que la tâche revient après publication, crée depuis `main` une nouvelle branche comme `t01-fix-1` et inscris-la dans la tâche. Si des modifications non commitées sont sans rapport avec la tâche, demande avant d'y toucher. Les fichiers de planification de la tâche entrent dans le premier commit.
4. Passe le statut à In Progress aux trois endroits : tête du fichier, journal et tableau de suivi.

## 2. Détermine où va le travail

Décide à partir des spécifications et du code, et écris la décision en deux lignes avant de commencer :

| Question | Si oui |
| --- | --- |
| Nouvelles données, règle métier ou droit ? | Backend. Lis `docs/backend.md` |
| Le client le voit ou l'utilise ? | `store`. Lis `docs/frontend.md` |
| Le boucher s'en sert pour gérer ? | `admin`. Lis `docs/frontend.md` |
| Les deux ? | Chaque application a ses écrans, l'API est unique |

S'il y a du backend et du frontend, commence par le backend, pour que l'interface s'appuie sur une réponse réelle et non imaginée.

## 3. Backend

De bas en haut : `data` et la migration, puis `repositories`, puis `services` avec leurs tests, puis `routes`.

- Pour chaque règle de la spécification, demande-toi : est-elle dans le service ? Si elle est dans une route ou un repository, déplace-la.
- Écris le test de succès et le test de refus avec chaque règle, pas à la fin.
- Ici Prisma est en version 8, avec une API différente de la 7 et de tes habitudes. Consulte la documentation actuelle avant d'écrire une requête ou une commande.
- Relis toi-même le SQL de la migration et vérifie que la version déployée continuera de fonctionner après.

## 4. Frontend

Avant d'écrire du JSX, dessine en quelques lignes l'arbre des composants : la route, le container, les components en dessous, et qui détient le state.

- Cherche d'abord dans `components/`. Réutilise ou étends l'existant avant de créer.
- Le container récupère les données et assemble, le component reçoit des props. Si un component a besoin de connaître l'URL ou d'appeler l'API, cette logique est au-dessus.
- Un fichier qui commence à faire plusieurs choses se découpe en cours de route.
- Les quatre états (chargement, vide, erreur, succès), le mobile et les textes en français (mise en page LTR, formats `fr-FR`) font partie du travail, pas d'une amélioration ultérieure.
- Ouvre l'écran et essaie-le dans le navigateur pendant que tu travailles.

## 5. En travaillant

- Fais seulement ce qui est dans la tâche. Un autre travail important que tu repères se signale comme tâche proposée.
- Nouvelle décision technique : prends-la et écris-la dans « Décisions techniques », ou dans `docs` si elle est générale. Nouvelle décision métier : demande.
- Fais de petits commits sur la branche, en anglais, décrivant le résultat comme dans `git log`. Pas de push : c'est le rôle de `/finalize-task`.
- Aucun mot de passe ni token dans le code ou les logs. Le dépôt est public.

## 6. Fin

1. Dans chaque partie modifiée : `npm run typecheck`, `npm run lint`, `npm run build`, et `npm test` dans le serveur. Lance les parties en parallèle pour gagner du temps.
2. Relis une fois tout le diff : chaque étape de la tâche est-elle faite ? Y a-t-il du superflu ?
3. Mets à jour le README du projet s'il y a une nouvelle commande ou un nouveau réglage.
4. Passe le statut à Implemented aux trois endroits. La ligne du journal dit ce qui a été fait et quelles vérifications ont réussi. Ne coche pas les critères d'acceptation : c'est le rôle de `/verify-task`.

Si une vérification échoue et que tu ne sais pas la corriger, laisse le statut à In Progress et rapporte l'échec tel quel.

L'étape suivante est `/verify-task`.
