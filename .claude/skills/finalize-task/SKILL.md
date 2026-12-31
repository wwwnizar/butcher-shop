---
name: finalize-task
description: Publier une tâche vérifiée de la boucherie Kilo et Quart - dernières vérifications (build, types, fuites, revue de code), merge sur main, puis contrôle du site en ligne sur Hostinger - et la passer à Published. Le merge déploie en production, seul l'utilisateur lance donc ce skill.
argument-hint: "[numéro de tâche, par ex. T01]"
disable-model-invocation: true
---

# Terminer et publier une tâche

Le merge sur `main` déploie automatiquement en production : ce skill est le dernier portail avant le client. Son lancement par l'utilisateur vaut accord pour le push de la branche, le merge sur `main` et la mise à jour du suivi après publication. Toute autre action sur la production demande une question. La tâche : $ARGUMENTS

Sans numéro, prends la tâche au statut Verified. S'il y en a plusieurs, demande.

## 1. Le portail

Ne continue que si tout ceci est vrai, sinon arrête-toi et dis ce qui manque :

- Le statut est Verified, et tous les critères « avant le déploiement » sont `[x]`.
- Tu es sur la branche de la tâche, sans modifications non commitées.
- La branche est à jour avec le dernier `main`. Si la mise à jour a modifié le code de la tâche ou créé un conflit, revérifie ce qui est touché.

## 2. Dernière relecture

**Vérifications :** lance en parallèle dans `store`, `admin` et `server` : `npm ci` puis `typecheck`, `lint` et `build`, plus `npm test` dans le serveur. Et construis les images finales.

**Rien ne fuit :**

- Secrets : cherche dans le diff, l'historique de la branche et la sortie du build des mots de passe, tokens, clés, `.env` et données personnelles. Le dépôt et les logs GitHub Actions sont publics. Si tu trouves un secret, arrête-toi : le retirer du dernier commit ne suffit pas, il faut le changer.
- Données : les réponses de l'API et les logs ne contiennent ni `password_hash`, ni tokens, ni données d'un autre client.
- Ressources : toute connexion, tout timer ou listener ouvert est fermé.

**Revue de code :** relis tout `git diff main...HEAD` d'un bloc au regard de `docs/backend.md`, `docs/frontend.md` et des spécifications, avec la méthode de `/verify-task`. Confie-la à un nouveau subagent si le code a été écrit ou vérifié dans la même conversation. Relis les migrations ligne par ligne : la version en ligne continuera-t-elle de fonctionner après ? Des données sont-elles supprimées ?

En cas de vrai problème, ne merge pas. Repasse le statut à In Progress avec la raison et signale le problème. Toute migration qui supprime des données exige d'abord l'accord explicite de l'utilisateur.

## 3. Le merge

1. Pousse la branche et ouvre une PR vers `main`, en anglais : ce qui change, pourquoi, et comment cela a été testé.
2. Attends les vérifications de la PR (`gh pr checks --watch`). En cas d'échec, lis le log et corrige la cause. Ne contourne ni ne désactive aucune vérification.
3. Quand tout réussit, merge avec un merge commit, en t'assurant que c'est bien le commit relu (`gh pr merge --merge --match-head-commit <sha>`).

## 4. Vérifie le site en ligne

Un merge réussi ne veut pas dire que la version est sortie.

1. Suis le workflow du merge commit jusqu'à la fin du job de déploiement : récupère son numéro avec `gh run list --workflow ci-cd.yml --commit <merge-sha>`, puis `gh run watch <run-id> --exit-status`. Sans `--exit-status`, un déploiement raté paraît réussi.
2. Récupère les domaines : `gh variable get STORE_DOMAIN --env production` et `ADMIN_DOMAIN`.
3. Lance `./deploy/smoke-test.sh "$STORE_DOMAIN" "$ADMIN_DOMAIN"`.
4. Teste un par un les critères « après le déploiement » sur la vraie adresse. S'il y a de l'UI, ouvre la page dans un navigateur en mobile et sur ordinateur, vérifie que la fonctionnalité est visible, fonctionne, et que la console est propre.
5. Pour vérifier le serveur lui-même, les commandes sont dans le README du projet, en lecture seule.

En production, contente-toi de lire. Ne crée ni commandes, ni produits, ni comptes de test sans accord. Si une page demande un mot de passe, c'est l'utilisateur qui le saisit.

**Si le déploiement échoue ou si le site a un problème :** dis-le immédiatement et clairement, et vérifie quelle version tourne. `deploy.sh` revient à l'ancienne version si la nouvelle ne démarre pas, mais ne restaure pas la base de données. Ne corrige pas à la main sur le serveur. Propose un revert ou un correctif et attends la décision. Le retour à In Progress avec la raison se commite sur `main` avec les seuls fichiers `docs`, et le correctif repart de `/implement-task` sur une nouvelle branche.

## 5. Clôture

Quand tous les critères « après le déploiement » réussissent :

1. Sur un `main` à jour, coche les critères et passe le statut à Published aux trois endroits. La ligne du journal donne le numéro du merge commit et la façon dont on a vérifié.
2. Commite et pousse uniquement les fichiers `docs`. Modifier seulement des `.md` ne redéploie pas.
3. Supprime la branche mergée, en local et sur GitHub.

Dans le rapport : l'adresse du site, la PR, le numéro du commit, ce qui a été testé en ligne, et ce qui ne l'a pas été.
