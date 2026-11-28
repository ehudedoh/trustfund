# Talk ia

Assistant de TrustFund pour le hackathon DevSpark. Cette première version dialogue en français, appelle des outils, lit Solana sans jamais écrire, et signale des anomalies possibles avec des règles explicables.

Talk ia ne signe pas de transaction, ne débloque pas d'argent, ne calcule pas le score de confiance et n'accuse personne.

## Installation (Windows, PowerShell)

Depuis le dossier du projet :

```powershell
C:\Users\dc\.local\bin\python3.15.exe -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Renseigner ensuite `.env`. Le fichier réel ne doit pas être commité. `DEMO_MODE` reste `false` tant qu'une démonstration fictive n'est pas voulue.

## Lancement

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Documentation interactive : `http://127.0.0.1:8000/docs`

Santé :

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
```

Chat :

Le chat exige deux en-têtes : `X-Internal-Key` et `X-User-Identity`. Le second est un jeton HMAC émis par le backend (`iss`, `aud`, `iat`, `exp`, `user_id`, `role`, `dossier_ids`). Le corps ne porte ni rôle ni utilisateur. Voir `docs/backend_contract.md`.

```powershell
$headers = @{
  "X-Internal-Key" = $env:INTERNAL_API_KEY
  "X-User-Identity" = $env:TALK_IA_TOKEN
}
$body = @{ message = "Comment fonctionne une tranche ?" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/v1/chat -Headers $headers -ContentType "application/json" -Body $body
```

Tests, sans Gemini et sans Solana réel :

```powershell
.\.venv\Scripts\python.exe -m pytest
```

Appels réels, à lancer à part :

```powershell
.\.venv\Scripts\python.exe -m pytest -m integration
.\.venv\Scripts\python.exe scripts\eval_scenarios.py
.\.venv\Scripts\python.exe scripts\list_gemini_models.py
.\.venv\Scripts\python.exe scripts\export_anomaly_dataset.py
```

## Modèle

Le nom vient de `TALK_IA_MODEL_NAME`. La clé de ce projet autorise `gemini-3.8-flash` pour `generateContent`. C'est le modèle retenu : texte, appels d'outils dans le SDK `google-genai`, et latence de la famille Flash. Le cœur passe par l'interface `LLMProvider`.

## Architecture

```
API FastAPI  /health  /api/v1/chat  /api/v1/events  /api/v1/anomalies/{id}/decision
        |
Orchestrateur Talk ia
        |
Agent conversationnel (boucle d'outils)    Agent antifraude (règles R01 à R07)
        |
Outils : backend (not_connected) | SolanaReader (lecture) | journal d'anomalies
        |
Canaux préparés : voix, email, SMS (non implémentés)
Agents préparés : document, vision, financier (désactivés)
```

## Agents

| Agent | Statut | Rôle actuel | Plus tard |
| --- | --- | --- | --- |
| orchestrateur | actif | Choisit un module et reste l'unique interlocuteur | — |
| conversationnel | actif | Dialogue et boucle d'outils | — |
| antifraude | actif | Règles fixes, explication en français | Améliorer les règles avec le journal |
| documentaire | désactivé | Répond `not_available` | OCR et justificatifs |
| vision | désactivé | Répond `not_available` | Photos de l'application |
| financier | désactivé | Répond `not_available` | Budgets et dépenses |

## Outils encore à brancher

| Outil | État |
| --- | --- |
| `get_project_details` | `not_connected` sans backend, dossier fictif en mode démo |
| `get_funding_status` | idem |
| `get_project_budget` | idem |
| `get_submitted_proofs` | idem |
| `get_payment_transaction` | idem, la référence vient du backend |
| `verify_transaction_onchain` | implémenté, lecture seule |
| `check_anomalies` | implémenté pour financeur et administrateur |
| `analyze_receipt` | `not_available` |
| `compare_expenses` | `not_connected` |
| `generate_verification_report` | `not_connected` |
| `draft_notification` | prépare un texte, n'envoie rien |

Le contrat proposé au backend est dans `docs/backend_contract.md`.

## Mode démo

`DEMO_MODE=false` par défaut. Un message utilisateur ne peut pas l'activer. Quand il est actif, `/health` le dit, `is_demo` vaut vrai, et chaque réponse commence par une mention fictive.

Dossiers : `demo-event` (sponsoring d'événement), `demo-ferme` (achat d'une récolte), `demo-campus` (sponsoring d'école, écarts volontaires de montant, de destinataire, de preuve, de score et de signature).

## Comment améliorer l'antifraude avec des données

Aucune détection par apprentissage dans cette version. Chaque alerte vient d'une règle et de faits observés. Le journal JSONL (`data/`, ignoré par Git) enregistre l'identifiant de dossier, la règle, la sévérité et les faits. Il ne stocke pas de donnée personnelle.

Un financeur ou un administrateur enregistre ensuite `confirmed`, `false_alarm` ou `needs_investigation`. `scripts/export_anomaly_dataset.py` n'exporte que ces lignes. C'est la matière pour ajuster les seuils, puis, plus tard seulement, pour évaluer un modèle. Talk ia ne prend pas la décision à la place de l'humain.

## Variables `.env`

`GEMINI_API_KEY`, `TALK_IA_MODEL_NAME`, `INTERNAL_API_KEY`, `RATE_LIMIT_PER_MINUTE`, `SESSION_TTL_SECONDS`, `MAX_MESSAGE_CHARS`, `MAX_HISTORY_MESSAGES`, `MAX_TOOL_ITERATIONS`, `LLM_TIMEOUT_SECONDS`, `MAX_ATTACHMENT_BYTES`, `BACKEND_BASE_URL`, `BACKEND_API_KEY`, `SOLANA_RPC_URL`, `SOLANA_NETWORK`, `SOLANA_TIMEOUT_SECONDS`, `DEMO_MODE`, `AMOUNT_TOLERANCE`, `ANOMALY_JOURNAL_PATH`, `CONFIDENCE_THRESHOLD`.

La clé interne locale de développement, si vous n'en avez pas choisi une autre, est `talk-ia-local-dev`.

## Hors de cette version

OCR, vision, analyse financière, voix, envoi d'emails et de SMS, écriture Solana, mémoire persistante des conversations, connexion réelle au backend.
