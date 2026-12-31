---
name: plan-new-task
description: Planifier une nouvelle tâche (T01, T02, ...) pour la boucherie Kilo et Quart et l'écrire dans docs/tasks avec le modèle du projet (Quoi, Pourquoi, Étapes de travail, Questions ouvertes). À utiliser dès que l'utilisateur veut planifier, ajouter, découper ou replanifier une fonctionnalité ou un travail, par exemple « planifie une tâche », « fais un plan », « la prochaine tâche », « je veux ajouter une fonctionnalité », même sans le mot « tâche ». Planification seulement, pas de code.
argument-hint: "[description du travail demandé]"
---

# Planifier une nouvelle tâche

Le résultat est un seul fichier de tâche prêt à implémenter, et une ligne dans le suivi. Ce skill n'écrit pas de code, car le propriétaire du projet relit d'abord le plan.

La demande : $ARGUMENTS

## 1. Comprendre la situation

- Lis `docs/README.md` et `docs/tasks/README.md`, puis les spécifications liées à la demande.
- Regarde le code réellement concerné. Un plan fondé sur des suppositions échoue à l'implémentation.
- Si la demande est floue, propose la prochaine tâche logique d'après les spécifications et le suivi.
- Si le plan dépend d'une bibliothèque ou d'un outil, consulte sa documentation actuelle. Si une hypothèse peut faire échouer la tâche, essaie-la dans un dossier temporaire hors du dépôt.

## 2. Déterminer la taille

Une tâche = un résultat testable et déployable seul. Si la demande est plus grande, n'écris que la première tâche et décris le reste en une ligne chacun, sans créer de fichiers.

## 3. Séparer le métier du technique

**Décision technique :** prends-la toi-même à partir des décisions de `docs`, et écris-la avec sa raison. Ne la demande pas. Si elle vaut pour tout le projet, elle va dans `docs` ; si elle ne vaut que pour cette tâche, dans « Décisions techniques ».

**Décision métier :** tout ce qui change la politique de la boucherie, ou ce que le client paie, s'engage à faire ou peut faire. Les choix ordinaires de présentation sont techniques. Cherche d'abord la réponse dans `docs`. Si elle n'y est pas, demande au propriétaire du projet avec une recommandation et sa raison. Peu de questions, et seulement celles dont la réponse change cette tâche. Si la tâche applique une règle marquée **(proposé)** dans `docs`, c'est une question à laquelle il faut répondre.

## 4. Écrire la tâche

1. Le numéro est le dernier du suivi + 1, au format `T02`. Le fichier : `docs/tasks/T02-short-name.md`, avec un nom court en anglais.
2. Copie [template.md](template.md) et remplis les sections dans le même ordre :
   - **Quoi :** le résultat, ce qui est dans la tâche et ce qui n'y est pas.
   - **Pourquoi :** le problème et en quoi c'en est un : qui est touché et ce qui arrive s'il persiste. « Parce qu'on en a besoin » n'est pas une raison.
   - **Étapes de travail :** dans l'ordre d'implémentation, chaque étape disant où les choses vivront selon `docs/backend.md` et `docs/frontend.md`.
   - **Questions ouvertes :** métier seulement.
   - **Critères d'acceptation :** chaque critère se teste et se répond par oui ou non, avec les cas de refus et les limites, pas seulement le succès. S'il y a de l'UI, inclure le mobile et les états chargement, vide et erreur.
3. Si la tâche change une règle ou une décision de `docs`, modifie la spécification en même temps.
4. Ajoute la ligne au suivi au statut To Do, et la première ligne du journal à la date du jour.

Écris en français, avec des phrases courtes, et les termes techniques en anglais, comme le reste de `docs`.

## 5. Demander et livrer

- Pose les questions métier, la recommandation en premier choix de chacune. Quand la réponse arrive, écris-la dans la tâche, fixe-la dans les spécifications, et retire la question de `docs/README.md` et la mention « proposé » le cas échéant. Une question sans réponse reste « En attente » dans la tâche, et la tâche ne commence pas.
- À la fin, dis : ce que fera la tâche et pourquoi, les décisions techniques importantes prises, et les questions encore en attente.
- Une fois le plan validé, commite à part les seuls fichiers de planification sur la branche courante, sans push. Cela ne bloque pas le déploiement d'une autre tâche en cours.
- Ne commence pas l'implémentation. L'étape suivante est `/implement-task`.
