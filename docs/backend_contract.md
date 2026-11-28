# Contrat proposé pour le backend TrustFund

Ce document est une **proposition à valider avec l'équipe backend**. Talk ia ne considère pas ces chemins comme déjà branchés. Tant que `BACKEND_BASE_URL` est vide, ou si l'appel échoue, les outils répondent `not_connected`.

Authentification de service : en-tête `X-Internal-Key`, clé partagée entre le backend et Talk ia. Elle est distincte du secret qui signe l'identité.

## Identité signée

Le backend est l'émetteur. Il envoie `X-User-Identity` sur `/api/v1/chat` et sur la décision d'anomalie. Talk ia ne lit ni `role` ni `user_id` dans le corps : ces champs sont refusés.

Jeton : `base64url(json).base64url(hmac-sha256)`. Revendications obligatoires :

- `iss` : `trustfund-backend`
- `aud` : `talk-ia`
- `iat` : émission, secondes Unix
- `exp` : expiration. La durée `exp - iat` ne dépasse pas `IDENTITY_MAX_TTL_SECONDS` (900 par défaut)
- `user_id`
- `role` : un des quatre rôles
- `dossier_ids` : liste des dossiers que cette personne peut ouvrir. Une liste vide n'ouvre aucun dossier.

Le secret de signature (`IDENTITY_SIGNING_SECRET`) est distinct de `GEMINI_API_KEY` et de `INTERNAL_API_KEY`.

Rotation normale : le nouveau secret devient `IDENTITY_SIGNING_SECRET`. L'ancien passe dans `IDENTITY_SIGNING_SECRET_PREVIOUS` le temps de la durée maximale d'un jeton, puis ce champ est vidé. L'ancien secret vérifie encore, il ne signe pas.

Rotation immédiate, secret compromis : ne pas recopier l'ancien secret dans `IDENTITY_SIGNING_SECRET_PREVIOUS`. Le champ reste vide, donc tout jeton signé avec l'ancien secret est refusé tout de suite. Le backend TrustFund doit recevoir le nouveau secret par un canal hors du dépôt et hors des journaux, remplacer le sien, et cesser d'émettre avec l'ancien avant le prochain appel à Talk ia. Talk ia ne pousse pas ce secret : `BACKEND_BASE_URL` reste vide tant que le backend réel n'est pas branché. Les deux côtés doivent changer de secret ensemble, sinon les jetons neufs sont refusés ou les anciens restent acceptés.

Un jeton pour un autre `aud`, expiré, émis dans le futur, ou mal signé est refusé. Un `project_id` absent de `dossier_ids` est refusé avant le modèle. Chaque outil de dossier refait ce contrôle. Une session n'est relue que si le `user_id` du jeton est celui qui l'a créée.

Proposition optionnelle, non branchée : `GET /api/v1/identities/{user_id}` renverrait le même objet (`user_id`, `role`, `dossier_ids`), sans nom, téléphone ni email. Talk ia n'appelle pas ce chemin aujourd'hui : le jeton suffit.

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

Le corps ne contient pas de rôle. Le rôle est celui du jeton : `financeur` ou `administrateur` seulement, et le dossier de l'anomalie doit figurer dans `dossier_ids`.
