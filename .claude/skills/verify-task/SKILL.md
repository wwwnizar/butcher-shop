---
name: verify-task
description: Vérifier une tâche implémentée de la boucherie Kilo et Quart avant publication - revue de code selon les règles du projet, chaque critère d'acceptation réellement testé, et contrôle UI, UX et responsive mobile s'il y a de l'UI - et la passer à Verified. À utiliser dès que l'utilisateur demande de vérifier, relire, tester, faire la QA ou contrôler une tâche ou ses écrans, par exemple « relis la tâche », « vérifie que la tâche marche », « essaie sur mobile ».
argument-hint: "[numéro de tâche, par ex. T01]"
---

# Vérifier une tâche

Le but est de trouver les problèmes avant le client. Considère que le code est faux tant que l'essai ne prouve pas le contraire, et ne te contente pas d'un code qui a l'air juste. La tâche : $ARGUMENTS

Sans numéro, prends la tâche au statut Implemented. Si elle est encore To Do ou In Progress, dis-le et arrête-toi.

Lis le fichier de la tâche et ses spécifications, `docs/backend.md` et `docs/frontend.md` selon les parties modifiées, puis `git diff main...HEAD`.

## 1. Revue de code

Si le code a été écrit dans la même conversation, confie la revue à un nouveau subagent : donne-lui le diff, le fichier de la tâche et les fichiers de règles, sans ton avis. Qui a écrit le code voit mal ses erreurs.

Relis dans cet ordre :

1. **Justesse :** fait-il ce que dit la spécification ? Les limites, les valeurs vides, deux requêtes au même instant ?
2. **Sécurité :** les droits sont-ils vérifiés sur le serveur ? Un client peut-il voir ce qui n'est pas à lui ? Des données sensibles dans une réponse ou un log ?
3. **Structure :** les couches du backend, et les containers, components et state du frontend, conformes aux fichiers de règles.
4. **Périmètre :** une étape manquante, ou du travail hors de la tâche ?
5. **Tests :** chaque règle a-t-elle un test qui échoue réellement si la règle est cassée ?

Chaque remarque doit dire : le fichier et la ligne, et ce que l'utilisateur subit à cause d'elle.

## 2. Vérifications

Lance en parallèle pour chaque partie modifiée : `npm run typecheck`, `npm run lint`, `npm run build`, et `npm test` dans le serveur. Si Docker, le déploiement ou les dépendances ont changé, construis et essaie aussi les images finales.

## 3. Critères d'acceptation

Démarre le projet avec `docker compose -f docker-compose.dev.yml up -d`, teste toi-même chaque critère un par un, et note ce que tu as vu.

- Teste les règles serveur par requête directe à l'API, car l'interface peut masquer le problème.
- Teste les droits 3 fois : visiteur, client et administrateur.
- N'utilise que des données de test locales.

## 4. UI et UX

S'il y a des écrans, ouvre-les dans le navigateur et prends des captures. Essaie chaque application modifiée.

**Tailles :** 360, 390, 768 et 1280. À chaque taille :

- Aucun défilement horizontal, aucun texte coupé ni élément superposé.
- Boutons et champs faciles à toucher au doigt (44 px), et le bouton principal visible sans chercher.
- Un nom long, un grand nombre ou une longue liste ne cassent pas la mise en page.

**Usage :**

- Fais tout le parcours comme le client ou le boucher, du début à la fin.
- Regarde toi-même les états chargement, vide et erreur, et essaie serveur arrêté.
- La mise en page LTR est correcte ; textes en français, montants en euros, dates `Europe/Paris` et poids compréhensibles.
- Le formulaire dit où est l'erreur et garde la saisie ; un double clic n'envoie pas deux fois.
- Le refresh, le bouton retour et le lien direct fonctionnent.
- Le clavier atteint tout, le focus est visible, et la console est sans erreur.

## 5. Problèmes

- **Clairs et dans le périmètre :** corrige-les selon les règles de `/implement-task` dans un commit à part, et refais chaque vérification potentiellement touchée.
- **Demandent une décision métier, un changement de plan, ou tu ne sais pas les corriger :** repasse le statut à In Progress, écris le problème dans le journal et demande.
- **Hors périmètre :** signale-les comme tâche proposée.

## 6. Résultat

Le statut ne passe à Verified que lorsque tous les critères « avant le déploiement » ont été testés avec succès et qu'aucun problème ne reste ouvert. Alors :

1. Coche `[x]` les critères de la tâche réussis, et ceux des spécifications dans `docs` entièrement satisfaits.
2. Mets à jour le statut aux trois endroits. La ligne du journal dit comment cela a été testé et combien de problèmes ont été corrigés.
3. Commite les changements sur la branche, et arrête seulement ce que tu as toi-même démarré.

Dans le rapport, commence par le résultat : Verified ou non. Puis les problèmes trouvés, et tout critère que tu n'as pas pu tester, avec la raison. Un critère non testé est annoncé comme tel et n'est pas compté comme réussi.

L'étape suivante est `/finalize-task`.
