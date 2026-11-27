# Contrat proposé pour le backend TrustFund

Ce document est une **proposition à valider avec l'équipe backend**. Talk ia ne considère pas ces chemins comme déjà branchés. Tant que `BACKEND_BASE_URL` est vide, ou si l'appel échoue, les outils répondent `not_connected`.

Authentification : en-tête `X-Internal-Key`, clé partagée entre le backend et Talk ia.

Les réponses ne doivent pas contenir de donnée personnelle (pas de nom, téléphone, email, clé privée). Les montants sont des chaînes décimales. Les dates sont en ISO 8601, fuseau UTC.

## Rôles

`beneficiaire` (porteur), `financeur`, `fournisseur`, `administrateur` (vérificateur).

## Statuts d'étape

`draft`, `proof_required`, `under_review`, `ready`, `paid`, `rejected`, `frozen`.

`frozen` signifie qu'un litige est ouvert : aucune tranche ne doit être débloquée.

## Lecture d'un dossier

`GET /api/v1/dossiers/{dossier_id}`

```json
{
  "dossier_id": "evt-001",
  "title": "Sponsoring d'un événement",
  "stage": "proof_required",
  "summary": "Texte court sans donnée personnelle.",
  "expected_amount": "1000.00",
  "asset": "USDC",
  "display_amount_fcfa": "600000",
  "supplier_payment_address": "AdressePubliqueDuFournisseur",
  "order_date": "2026-01-10T00:00:00Z",
  "confidence_score": 92,
  "tranche_requested_or_paid": true,
  "previous_proof_count": 2,
  "proof_timestamps": ["2026-01-12T10:00:00Z"],
  "signature": "SignatureDeLaTransaction",
  "signature_other_dossiers": [],
  "payment_exists": true
}
```

`confidence_score` est calculé par le backend. Talk ia ne le recalcule pas. Le seuil de déblocage est 80.

`supplier_payment_address` est l'adresse de paiement enregistrée du fournisseur.

`signature` est la signature de la transaction associée au paiement. `signature_other_dossiers` liste les autres dossiers qui référencent la même signature (règle R04).

## Autres lectures

- `GET /api/v1/dossiers/{dossier_id}/funding` : `stage`, `tranche_id`, `frozen`.
- `GET /api/v1/dossiers/{dossier_id}/budget` : `expected_amount`, `asset`, `display_amount_fcfa`.
- `GET /api/v1/dossiers/{dossier_id}/proofs` : liste `{ "id", "timestamp", "reference" }`. Pas de contenu binaire.
- `GET /api/v1/dossiers/{dossier_id}/payment` : `signature`, `expected_amount`, `supplier_payment_address`.
- `GET /api/v1/dossiers/{dossier_id}/rules` : le même objet que la fiche dossier, réservé au contrôle d'anomalies.

`404` si le dossier n'existe pas. Toute autre erreur est traitée par Talk ia comme `not_connected`.

## Événements que le backend envoie à Talk ia

`POST` sur Talk ia, pas sur le backend : `/api/v1/events`.

Types : `payment_confirmed`, `proof_submitted`, `tranche_requested`, `tranche_validated`, `dispute_opened`, `delivery_confirmed`.

Le backend décide ensuite quels brouillons envoyer. Talk ia n'envoie rien.

## Décision humaine

`POST /api/v1/anomalies/{anomaly_id}/decision` sur Talk ia.

`decision` : `confirmed`, `false_alarm` ou `needs_investigation`.
`role` : `financeur` ou `administrateur` seulement.
