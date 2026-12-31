# T18 : Paiement en ligne

| | |
| --- | --- |
| **Statut** | Implemented |
| **Partie** | Backend / Store / Admin |
| **Branche** | `t18-payment` |
| **Spécifications** | [product.md](../product.md#livraison-et-paiement) |
| **Dépend de** | T17 |

## Quoi : qu'est-ce qu'on construit ?

Le client peut payer sa commande en ligne, en euros. Les détails et les étapes seront écrits après les réponses aux questions métier.

## Pourquoi : pour quelle raison ?

**Le problème :** aujourd'hui, le paiement se fait uniquement en espèces à la livraison.

**Pourquoi c'est un problème :** le propriétaire du projet veut que le client puisse payer depuis le site. Actuellement, [product.md](../product.md#livraison-et-paiement) place le paiement en ligne hors du périmètre.

## Étapes de travail

- Une commande pesée, pas encore livrée, se paie par carte sur la page de Stripe depuis « Mes commandes ».
- Stripe confirme par webhook (`/api/payments/webhook`) ; au retour du client, le serveur le vérifie aussi.
- Une commande payée ne change plus de poids. Annulée après paiement, elle se rembourse depuis Stripe.
- Clés : secrets GitHub `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET`, copiés sur le VPS au déploiement.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Quel prestataire de paiement ? | Stripe, avec un compte marchand | Stripe (2026-12-31). Le propriétaire du projet est en France (2026-12-31), un pays pris en charge par Stripe |
| Les espèces restent-elles possibles ? | Oui, le paiement en ligne est une seconde option | Oui (2026-12-31) |
| Quand le client paie-t-il ? Le total final est fixé après la pesée | Un lien de paiement du montant final, après la saisie du poids réel par l'administrateur | Après la pesée (2026-12-31) |
| Quels moyens de paiement ? | Cartes et portefeuilles électroniques | Cartes, dont Apple Pay et Google Pay (2026-12-31) |

## Décisions techniques

- **Données de carte :** elles ne passent pas par notre serveur. Le paiement se fait sur la page du prestataire.
- **Clés du prestataire :** dans la configuration du serveur sur le VPS, pas dans le code. Le dépôt est public.

## Critères d'acceptation

À écrire après les réponses.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-31 | To Do | Tâche ouverte, en attente des réponses métier |
| 2026-12-31 | Implemented | Branche `t18-payment` (PR #2) : contrôles et tests réussis sur GitHub. Pas encore essayé avec Stripe, pas déployé |
| 2026-12-31 | Implemented | En ligne en mode test (PR #2 fusionnée) : déploiement et test de fumée réussis. Paiement Stripe pas encore essayé |
