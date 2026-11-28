# Lier Talk ia au backend TrustFund

Talk ia est une API à part. Elle ne lit les dossiers réels que si le backend expose le contrat de `docs/backend_contract.md`, et seulement quand `DEMO_MODE=false`.

Tant que `BACKEND_BASE_URL` est vide, ou si l'appel échoue, les outils dossier répondent `not_connected`. Talk ia ne signe pas de transaction et n'envoie ni email ni SMS.

## Les deux sens

```
Application TrustFund
        |  POST /api/v1/chat          en-têtes X-Internal-Key + X-User-Identity
        |  POST /api/v1/events        en-tête X-Internal-Key
        |  POST /api/v1/anomalies/{id}/decision
        v
Talk ia  (ce dépôt, par défaut http://127.0.0.1:8000)
        |  GET /api/v1/dossiers/...   en-tête X-Internal-Key
        v
Backend TrustFund
```

Trois secrets distincts, échangés hors de Git :

| Variable dans le `.env` de Talk ia | Qui l'envoie | Rôle |
| --- | --- | --- |
| `INTERNAL_API_KEY` | le backend, vers Talk ia | prouve que l'appel vers Talk ia vient du backend |
| `BACKEND_API_KEY` | Talk ia, vers le backend | prouve que l'appel vers le backend vient de Talk ia |
| `IDENTITY_SIGNING_SECRET` | le backend signe, Talk ia vérifie | le jeton dit qui parle et quels dossiers il peut ouvrir |

`INTERNAL_API_KEY` et `BACKEND_API_KEY` peuvent porter la même valeur si vous choisissez une seule clé de service. Il faut alors la copier dans les deux variables. `IDENTITY_SIGNING_SECRET` reste un autre secret.

## Côté Talk ia

Dans `.env`, après la copie de `.env.example` :

```text
DEMO_MODE=false
BACKEND_BASE_URL=http://127.0.0.1:9000
BACKEND_API_KEY=<la clé que le backend attend>
INTERNAL_API_KEY=<la clé que Talk ia attend du backend>
IDENTITY_SIGNING_SECRET=<le même secret que le backend>
IDENTITY_ISSUER=trustfund-backend
IDENTITY_AUDIENCE=talk-ia
```

Remplace l'hôte et le port par ceux du backend. Aucune de ces valeurs ne se commite.

`DEMO_MODE=true` ignore `BACKEND_BASE_URL` et sert les dossiers fictifs. Remets `false` pour le branchement réel.

Relance Talk ia après chaque changement de `.env`. Un processus déjà lancé garde l'ancienne configuration.

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

`GET http://127.0.0.1:8000/health` doit répondre `status` égal à `ok` et `demo_mode` égal à `false`.

## Côté backend : ce que Talk ia appelle

Talk ia envoie `X-Internal-Key: <BACKEND_API_KEY>`. Pas de jeton utilisateur sur ces lectures.

| Outil Talk ia | Requête |
| --- | --- |
| `get_project_details` | `GET /api/v1/dossiers/{dossier_id}` |
| `get_funding_status` | `GET /api/v1/dossiers/{dossier_id}/funding` |
| `get_project_budget` | `GET /api/v1/dossiers/{dossier_id}/budget` |
| `get_submitted_proofs` | `GET /api/v1/dossiers/{dossier_id}/proofs` |
| `get_payment_transaction` | `GET /api/v1/dossiers/{dossier_id}/payment` |
| `check_anomalies` | `GET /api/v1/dossiers/{dossier_id}/rules` |

`404` devient `not_found`. Toute autre erreur HTTP, un JSON illisible ou un réseau coupé devient `not_connected`.

Le corps de `GET /api/v1/dossiers/{dossier_id}` et de `.../rules` est décrit dans `docs/backend_contract.md`. À respecter :

- pas de nom, téléphone, email ni clé privée ;
- montants en chaînes décimales (`"1000.00"`) ;
- dates en ISO 8601, UTC ;
- `confidence_score` calculé par le backend (Talk ia ne le recalcule pas) ;
- `signature` : signature Solana du paiement, si elle existe ;
- `signature_other_dossiers` : autres dossiers qui citent la même signature.

Les statuts d'étape attendus : `draft`, `proof_required`, `under_review`, `ready`, `paid`, `rejected`, `frozen`.

## Côté backend : appeler Talk ia

Chaque appel vers Talk ia porte `X-Internal-Key` égal à `INTERNAL_API_KEY`.

Le chat et la décision d'anomalie portent en plus `X-User-Identity`. Le corps ne contient ni `role` ni `user_id` : Talk ia refuse ces champs.

### Jeton d'identité

Format : `base64url(json).base64url(hmac-sha256)`.

Le JSON est canonique : clés triées, sans espaces (`sort_keys`, séparateurs `,` et `:`). Le HMAC-SHA256 se calcule sur ces octets exacts, avec `IDENTITY_SIGNING_SECRET`. Le base64 est URL-safe, sans `=`.

Champs obligatoires :

- `iss` : `trustfund-backend`
- `aud` : `talk-ia`
- `iat` et `exp` : secondes Unix. `exp - iat` ne dépasse pas `IDENTITY_MAX_TTL_SECONDS` (900 par défaut)
- `user_id`
- `role` : `beneficiaire`, `financeur`, `fournisseur` ou `administrateur`
- `dossier_ids` : dossiers que cette personne peut ouvrir. Une liste vide n'en ouvre aucun.

Un `project_id` absent de `dossier_ids` est refusé avant le modèle.

### Chat

`POST http://127.0.0.1:8000/api/v1/chat`

```json
{ "message": "Quel est le statut de ce dossier ?", "project_id": "evt-001" }
```

`project_id` est facultatif. S'il est présent, il doit figurer dans `dossier_ids`.

### Événements

`POST http://127.0.0.1:8000/api/v1/events`, avec seulement la clé interne.

Types acceptés : `payment_confirmed`, `proof_submitted`, `tranche_requested`, `tranche_validated`, `dispute_opened`, `delivery_confirmed`.

```json
{
  "type": "payment_confirmed",
  "dossier_id": "evt-001",
  "amount": "1000.00",
  "currency": "USDC",
  "signature": "SignatureDeLaTransaction",
  "tranche_id": "t1",
  "confidence_score": 92
}
```

La réponse contient des brouillons. `dispatched` reste faux : Talk ia n'envoie rien. Le backend choisit ensuite quoi envoyer.

### Décision humaine

`POST http://127.0.0.1:8000/api/v1/anomalies/{anomaly_id}/decision`

```json
{ "decision": "confirmed" }
```

Valeurs : `confirmed`, `false_alarm`, `needs_investigation`. Le jeton doit être `financeur` ou `administrateur`, et le dossier de l'anomalie doit être dans `dossier_ids`.

## Vérifier le lien

1. `GET /health` : `demo_mode` est faux.
2. Depuis le backend, un `GET /api/v1/dossiers/{id}` avec `X-Internal-Key` répond 200 pour un dossier connu.
3. Un chat avec un jeton valide et ce `project_id` ne répond plus « pas encore accès » pour une question de statut.
4. Un jeton dont `dossier_ids` ne contient pas ce dossier reçoit 403.
5. Un `POST /api/v1/events` reçoit des brouillons et `dispatched` égal à faux.

Si le chat dit encore que l'information n'est pas accessible : `BACKEND_BASE_URL` vide, `DEMO_MODE` encore vrai, serveur non relancé, clé refusée, ou chemin différent de ceux du tableau.
