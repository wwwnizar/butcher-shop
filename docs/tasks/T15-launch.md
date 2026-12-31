# T15 : Lancement

| | |
| --- | --- |
| **Statut** | To Do |
| **Partie** | Store + Infra |
| **Branche** | `t15-launch` |
| **Spécifications** | [product.md](../product.md) en entier, surtout les critères d'acceptation |
| **Dépend de** | [T13](T13-order-alerts.md) et [T14](T14-production-readiness.md) |

## Quoi : qu'est-ce qu'on construit ?

La boutique ouvre aux vrais clients : contenu complet, politiques claires, parcours testé de la consultation à la remise, et première vraie commande reçue.

**Dans la tâche :**

- Une page de politiques : poids approximatif, annulation, réception et confidentialité.
- L'aperçu du lien partagé sur WhatsApp, et l'exclusion de l'admin des résultats de recherche.
- L'essai de tout le parcours, puis l'ouverture des commandes.

**Hors de la tâche :**

- Un domaine propre : la décision est de commencer avec l'adresse actuelle. Les étapes du changement sont dans le README du projet.
- Les statistiques : une tâche après le lancement.

## Pourquoi : pour quelle raison ?

**Le problème :** chaque partie a été testée seule, les commandes sont fermées et le client ignore la politique du magasin.

**Pourquoi c'est un problème :** les défauts entre les parties n'apparaissent que dans le parcours complet ; si le premier client les trouve, il ne reviendra pas. Un client qui ignore que le poids varie ou jusqu'à quand il peut annuler sera en désaccord avec le magasin sur le pas de sa porte.

## Étapes de travail

0. **Fermer la version de démonstration :** `DEMO_ACCOUNTS: "false"`, et suppression des produits, commandes et comptes de démonstration avec l'accord du propriétaire du projet. Détails dans [T16](T16-demo.md).
1. **Politiques :** un container `PoliciesPage` dans la boutique, lié depuis le footer et la page de confirmation. Le texte est écrit d'après les règles de `product.md` et relu par le propriétaire du projet.
2. **Métadonnées :** titre, description et image de partage dans `store/index.html`, icône mobile, `robots.txt` dans les deux applications, admin en `noindex`.
3. **Parcours complet :** sur les images finales en local : inscription, panier, commande, pesée, livraison, remise. Puis le parcours d'annulation et celui du refus à la livraison.
4. **Contenu réel :** le propriétaire du projet relit les produits, prix, images, stock, zones et frais.
5. **Première commande en ligne :** le propriétaire du projet ouvre les commandes depuis l'admin, passe une vraie commande depuis son mobile et la mène jusqu'à la remise.
6. **Décision :** si tout va bien, les commandes restent ouvertes. Sinon, on les ferme avec le même bouton.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Sur quelle adresse lance-t-on ? | Un domaine propre | L'adresse actuelle (2026-12-29) |

Aucune question en attente. Le texte des politiques doit être validé par le propriétaire du projet avant le déploiement ; c'est un critère d'acceptation ci-dessous.

## Décisions techniques

- **L'ouverture des commandes est faite par le propriétaire du projet :** c'est lui qui recevra les commandes, et c'est un changement en production.
- **La première commande est réelle, pas un test :** marchandise et remise effectives, pour que le stock et les ventes restent justes.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [ ] Le propriétaire du projet a validé le texte des politiques.
- [ ] Les trois parcours réussissent sur les images finales, à partir de 360 de large pour le client et de 768 pour l'administrateur, et la somme des mouvements égale le solde à la fin.
- [ ] Tous les critères d'acceptation de `product.md`, `auth.md` et `architecture.md` sont cochés, sauf les statistiques.
- [ ] L'admin, les pages de compte et de commandes ne sont pas indexés.
- [ ] La boutique fonctionne sur Safari iPhone et Chrome Android.

Après le déploiement (Published) :

- [ ] Le lien de la boutique sur WhatsApp affiche le nom, la description et l'image.
- [ ] Chaque produit visible a un prix, une image et un stock vérifiés par le propriétaire du projet.
- [ ] La première vraie commande a sonné sur l'appareil du magasin, a été pesée, remise, et le client a vu le total final.
- [ ] Les commandes sont ouvertes et la surveillance réussit 24 heures après l'ouverture.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
