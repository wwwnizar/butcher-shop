# T14 : Préparer le serveur pour les clients

| | |
| --- | --- |
| **Statut** | To Do |
| **Partie** | Infra |
| **Branche** | `t14-production-readiness` |
| **Spécifications** | [architecture.md](../architecture.md) (décisions 8 et 11) |
| **Dépend de** | [T03](T03-admin-catalog.md) ; peut se faire en parallèle de toute tâche suivante |

## Quoi : qu'est-ce qu'on construit ?

Si le site tombe, le propriétaire du projet l'apprend par e-mail avant les clients. Le serveur ne s'arrête pas faute de place à cause des logs, et le site a les protections navigateur de base.

**Dans la tâche :**

- Une surveillance toutes les 15 minutes depuis l'extérieur du serveur.
- Une limite à la taille des logs.
- Les security headers de la boutique et de l'admin.
- Une revue de la configuration du serveur.

**Hors de la tâche :**

- Sauvegarde quotidienne : le propriétaire du projet a dit que ce n'était pas important pour l'instant (2026-12-29). Il existe une sauvegarde hebdomadaire de Hostinger : si le serveur est perdu, jusqu'à 7 jours de données peuvent disparaître.

## Pourquoi : pour quelle raison ?

**Le problème :** le site a besoin d'une alerte en cas de panne, d'une limite des logs et d'une revue de la configuration du serveur avant que des clients n'arrivent.

**Pourquoi c'est un problème :** si le site tombe la nuit, le premier informé sera un client qui ne peut pas commander. Un disque plein arrête la base de données, donc toutes les commandes. Et le site contiendra des noms, adresses et numéros de vraies personnes.

## Étapes de travail

1. **Surveillance :** `.github/workflows/uptime.yml` lance `deploy/smoke-test.sh` sur le site en ligne toutes les 15 minutes.
2. **Logs :** limite de taille et de nombre de fichiers par service dans `docker-compose.yml`.
3. **Headers :** dans la configuration Caddy : HSTS, CSP, interdiction d'afficher le site dans un autre site, `nosniff`. `smoke-test.sh` les vérifie.
4. **Serveur :** un examen en lecture seule de sa configuration et de ses mises à jour, puis des propositions de changements dans la conversation.
5. **Documentation :** dans le README : que faire quand le site tombe, comment restaurer la sauvegarde hebdomadaire depuis hPanel et ce qui sera perdu.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Garde-t-on une sauvegarde quotidienne hors du serveur ? | La sauvegarde quotidienne de Hostinger | Pas important pour l'instant (2026-12-29) |

Aucune question en attente.

## Décisions techniques

- **Surveillance depuis GitHub Actions :** déjà là, sans nouveau compte, et l'e-mail va à la dernière personne ayant modifié l'horaire du workflow. Inconvénients : l'horaire peut prendre du retard, et il s'arrête seul si le dépôt reste 60 jours sans activité.
- **Les domaines en variables au niveau du dépôt pour la surveillance :** utiliser l'environment `production` enregistrerait un nouveau deployment tous les quarts d'heure.
- **Changements de configuration du serveur avec accord au moment voulu :** une erreur pourrait nous fermer l'accès au serveur et bloquer les déploiements.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [ ] Le workflow réussit sur le site en ligne et échoue s'il vise une adresse arrêtée.
- [ ] Chaque service a une limite de logs dans la configuration finale.
- [ ] La boutique et l'admin fonctionnent avec les headers sur les images finales, sans erreur CSP dans la console, y compris l'envoi et l'aperçu des images.
- [ ] Le site ne s'ouvre pas dans une `iframe` d'un autre site.
- [ ] Le rapport d'examen du serveur est donné à l'utilisateur dans la conversation, sans détails sensibles dans le dépôt, qui est public.

Après le déploiement (Published) :

- [ ] Les headers sont présents sur les deux domaines en ligne.
- [ ] Un e-mail d'échec de test est arrivé au propriétaire du projet.
- [ ] Après les changements acceptés, seuls les ports 22, 80 et 443 sont ouverts, et le déploiement fonctionne toujours.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
