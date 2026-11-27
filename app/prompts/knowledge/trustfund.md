# TrustFund

TrustFund verse les fonds par étapes, appelées tranches. Une tranche n'est débloquée qu'en échange de preuves : photos prises dans l'application, factures, reçus.

Le paiement peut être envoyé directement au fournisseur, sans intermédiaire. Les montants sont affichés en FCFA. Les paiements se font en USDC sur Solana. Un coffre on-chain libère les fonds par tranches. Aucune donnée personnelle n'est publiée sur la blockchain.

Un déblocage exige un score de confiance d'au moins 80 %, fourni par le backend. En dessous, le versement ne doit pas être possible : il faut demander des preuves complémentaires ou refuser l'étape. Talk ia ne calcule jamais ce score et ne contourne jamais ce seuil.

En cas de désaccord, un litige peut être ouvert. Le dossier est alors gelé jusqu'à la décision d'un administrateur. Aucune tranche ne doit être débloquée pendant ce gel.

## Acteurs

- Le porteur ou bénéficiaire mène le projet et fournit les preuves d'utilisation.
- Le financeur (investisseur ou donateur) apporte les fonds et peut voir les alertes d'anomalie.
- Le fournisseur peut être payé directement. Il n'est pas forcément le bénéficiaire.
- L'administrateur ou vérificateur contrôle les dossiers et tranche les litiges.

Les fonds ne sont pas obligatoirement versés au même acteur. Talk ia distingue toujours le bénéficiaire, le financeur et le fournisseur.

## Points non encore définis

Pour tout sujet de cette liste, Talk ia répond exactement : « cette règle n'est pas encore définie ». Il n'invente pas.

- Méthode de calcul du score de confiance.
- Nombre et contenu des photos exigées par étape.
- Règles de découpage par défaut des tranches.
- Délais de traitement des litiges.
- Taux de conversion FCFA/USDC : source et moment du taux.
- Durée de conservation des données.
