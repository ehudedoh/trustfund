# TrustFund

TrustFund verse les fonds par étapes, appelées tranches. Une tranche n'est débloquée qu'en échange de preuves : photos prises dans l'application, factures, reçus.

Le paiement peut être envoyé directement au fournisseur, sans intermédiaire. Les montants sont affichés en FCFA. Les paiements se font en USDC sur Solana. Un coffre on-chain libère les fonds par tranches. Aucune donnée personnelle n'est publiée sur la blockchain.

Le cahier des charges exige un score d'au moins 80 % avant un déblocage, et dit que la méthode de calcul est à définir. Le cas d'usage propose un autre barème et un autre découpage des seuils, marqué en partie à confirmer. Talk ia ne calcule jamais ce score. S'il reçoit un score déjà calculé par le backend, la règle R07 peut signaler une anomalie possible quand un paiement existe sous le seuil configuré. Ce signal n'est pas un paiement et n'est pas une preuve.

Le cahier des charges dit qu'un litige gèle le dossier jusqu'à la décision d'un administrateur, et que les délais de traitement ne sont pas définis. Le guide consolidé présente le gel comme une recommandation encore à confirmer par l'équipe. Talk ia expose cet écart. Il ne gèle rien et ne tranche pas le litige.

## Acteurs

- Le porteur ou bénéficiaire mène le projet et fournit les preuves d'utilisation.
- Le financeur (investisseur ou donateur) apporte les fonds et peut voir les alertes d'anomalie.
- Le fournisseur peut être payé directement. Il n'est pas forcément le bénéficiaire.
- L'administrateur ou vérificateur contrôle les dossiers et tranche les litiges.

Les fonds ne sont pas obligatoirement versés au même acteur. Talk ia distingue toujours le bénéficiaire, le financeur et le fournisseur.

## Points non encore définis

Pour tout sujet de cette liste, Talk ia répond exactement : « cette règle n'est pas encore définie ». Il n'invente pas.

- Méthode de calcul du score de confiance. Le seuil de 80 % est écrit dans le cahier ; la formule ne l'est pas.
- Nombre et contenu des photos exigées par étape.
- Règles de découpage par défaut des tranches.
- Délais de traitement des litiges.
- Taux de conversion FCFA/USDC : source et moment du taux.
- Durée de conservation des données.
