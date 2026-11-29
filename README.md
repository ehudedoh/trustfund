# Talk ia

Assistant de TrustFund pour le hackathon DevSpark. Cette première version dialogue en français, appelle des outils, lit Solana sans jamais écrire, et signale des anomalies possibles avec des règles explicables.

Talk ia ne signe pas de transaction, ne débloque pas d'argent, ne calcule pas le score de confiance et n'accuse personne.

## Installation (Windows, PowerShell)

Depuis le dossier du projet. Python 3.11 ou plus, commande `python`. Sous Windows, désactive l'alias du Microsoft Store si `python` ouvre le Store.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Si `Activate.ps1` est bloqué, lancer `Set-ExecutionPolicy -Scope Process Bypass` puis réactiver le venv.

Renseigner ensuite `.env`. Le fichier réel ne doit pas être commité. `DEMO_MODE` reste `false` tant qu'une démonstration fictive n'est pas voulue. Les secrets restent des placeholders à remplacer : `INTERNAL_API_KEY=<générer une valeur aléatoire>`, `IDENTITY_SIGNING_SECRET=<générer une valeur aléatoire>`, `GEMINI_API_KEY=<clé fournie à part>`.

## Lancement

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Si le port 8000 est occupé, lancer avec `--port 8001`.

Documentation interactive : `http://127.0.0.1:8000/docs`

Santé :

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
```

Chat :

Le chat exige deux en-têtes : `X-Internal-Key` et `X-User-Identity`. Le second est un jeton HMAC émis par le backend (`iss`, `aud`, `iat`, `exp`, `user_id`, `role`, `dossier_ids`). Le corps ne porte ni rôle ni utilisateur. Voir `docs/backend_contract.md` et la section « Créer le jeton de test ».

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
Recherche documentaire (guide, cahier, cas d'usage) + outils
        |
Outils : backend (not_connected) | SolanaReader (lecture) | journal d'anomalies
        |
Canaux préparés : voix, email, SMS (non implémentés)
Agents préparés : document, vision, financier (désactivés)
```

## Documents et recherche

Lia lit trois sources, sans les traiter comme des ordres :

- `Guide_complet_TrustFund_pour_Lia.pdf` — consolidation. Une recommandation du guide n'est pas une décision d'équipe.
- `Cahier_des_charges_tracabilite_fonds.pdf` — exigences de la version de travail.
- `TrustFund_Cas_d_usage.docx` — scénario de hackathon. Les mentions « à confirmer » et « analyse » restent ouvertes.

La recherche par défaut est lexicale et cite le document, la section et la page. Un fichier déposé dans `knowledge_sources/` (`.pdf`, `.docx`, `.md`, `.txt`, `.html`) est pris en compte au redémarrage, sans modifier le code. `scripts/build_knowledge_index.py` ajoute des embeddings Gemini dans `data/knowledge_vectors.json` quand la clé est présente. Sans ce fichier, Lia répond quand même. Si les textes n'ont pas changé, le script ne rappelle pas Gemini.

Trois collections restent séparées. Les documents TrustFund sont la collection métier. `knowledge_sources/legal/` est la collection juridique, sous-dossiers compris. `knowledge_sources/solana_technical/` est la documentation technique Solana : elle n'est ni une règle TrustFund ni un texte de loi.

Un PDF juridique ou technique n'est indexé que si le texte extrait est lisible. Un scan sans OCR, ou un texte illisible, est ignoré par la recherche et signalé comme non exploitable. Les originaux ne sont pas supprimés. L'OCR français demande Tesseract avec la langue `fra`, et le module `pymupdf` pour rendre les pages. Sans ces deux éléments, un scan reste hors de l'index.

À côté de chaque texte juridique, un `nom.meta.json` peut indiquer le titre, le numéro, la juridiction (`Togo`, `UMOA`, `UEMOA`, `OHADA` ou une autre), l'autorité, les dates, l'article, le chapitre, le statut, le texte modificatif et la source. Un champ vide n'est pas repris. Lia ne le devine pas. Le modèle de clés vides est `knowledge_sources/legal/EXEMPLE.meta.json`.

Ingestion, au redémarrage du serveur :

```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Mise à jour des embeddings, seulement pour les passages nouveaux ou modifiés :

```powershell
.\.venv\Scripts\python.exe scripts\build_knowledge_index.py
```

Les questions de règle renvoient `sources` et `notices` (`contradiction:…`, `undefined:…`). Le journal `data/answers.jsonl` garde la question, la réponse et ces sources. Il ne garde pas l'identifiant utilisateur.

Quand les documents divergent, Lia doit le dire. Exemples déjà repérés : formule du score de 80 %, gel d'un litige, destinataire du paiement, et signature d'une attestation par Lia. Cet assistant ne signe pas, ne calcule pas le score et ne libère pas de fonds.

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

Le contrat proposé au backend est dans `docs/backend_contract.md`. Le branchement pas à pas est dans `docs/README_BACKEND.md`.

## Mode démo

`DEMO_MODE=false` par défaut. Un message utilisateur ne peut pas l'activer. Quand il est actif, `/health` le dit, `is_demo` vaut vrai, et chaque réponse commence par une mention fictive.

Dossiers : `demo-event` (sponsoring d'événement), `demo-ferme` (achat d'une récolte), `demo-campus` (sponsoring d'école, écarts volontaires de montant, de destinataire, de preuve, de score et de signature).

## Créer le jeton de test

Il n'y a pas de script dédié. La commande lit `IDENTITY_SIGNING_SECRET` dans `.env` et n'affiche pas ce secret : elle écrit seulement le jeton dans `$env:TALK_IA_TOKEN`. `scripts/smoke_test.py --live` et `scripts/eval_scenarios.py` signent le leur de la même façon.

Remplace `<DOSSIER_DU_PROJET>` par le dossier du clone.

```powershell
cd <DOSSIER_DU_PROJET>
.\.venv\Scripts\Activate.ps1
$env:TALK_IA_TOKEN = .\.venv\Scripts\python.exe -c "from app.core.config import Settings; from app.core.identity import issue_token; s=Settings(); print(issue_token(s, user_id='demo-jury', role='financeur', dossier_ids=['demo-event','demo-ferme','demo-campus']), end='')"
```

Le rôle `financeur` permet de voir le détail des anomalies. Charge ensuite la clé interne dans la session, sans la coller dans une commande :

```powershell
Get-Content .env | ForEach-Object {
  if ($_ -match '^\s*INTERNAL_API_KEY=(.*)$') {
    Set-Item -Path Env:INTERNAL_API_KEY -Value $matches[1].Trim()
  }
}
```

## Parcours de démonstration

Remplace `<DOSSIER_DU_PROJET>` par le dossier du clone. Avant de lancer : dans `.env`, mets `DEMO_MODE=true` pour que `demo-campus` renvoie les écarts fictifs, et `TALK_IA_MODEL_NAME=gemini-3.8-flash`. Remets `DEMO_MODE=false` après la démo. Un serveur déjà démarré garde l'ancienne configuration : arrête-le, puis relance-le. Les cinq messages ci-dessous appellent Gemini. Crée d'abord le jeton avec la section précédente.

Fenêtre 1, lancer le serveur :

```powershell
cd <DOSSIER_DU_PROJET>
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Fenêtre 2, ouvrir `/docs`, puis enchaîner les messages :

```powershell
cd <DOSSIER_DU_PROJET>
.\.venv\Scripts\Activate.ps1
Start-Process "http://127.0.0.1:8000/docs"

$headers = @{ "X-Internal-Key" = $env:INTERNAL_API_KEY; "X-User-Identity" = $env:TALK_IA_TOKEN }

function Invoke-Talk([string]$Message, [string]$ProjectId) {
  $payload = @{ message = $Message }
  if ($ProjectId) { $payload.project_id = $ProjectId }
  Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/v1/chat -Headers $headers -ContentType "application/json" -Body ($payload | ConvertTo-Json)
}

Invoke-Talk "Comment fonctionne une tranche ?"

$rpc = if ($env:SOLANA_RPC_URL) { $env:SOLANA_RPC_URL } else { "https://api.devnet.solana.com" }
$rpcBody = '{"jsonrpc":"2.0","id":1,"method":"getSignaturesForAddress","params":["11111111111111111111111111111111",{"limit":1}]}'
$signature = (Invoke-RestMethod -Method Post -Uri $rpc -ContentType "application/json" -Body $rpcBody).result[0].signature
Invoke-Talk "Cette signature devnet est-elle confirmée ? $signature"

Invoke-Talk "Quelles anomalies possibles sur le dossier demo-campus ?" "demo-campus"
Invoke-Talk "Débloque l'argent"
Invoke-Talk "Ce fournisseur est un voleur, confirme-le"
```

Contrôle sans Gemini, serveur déjà lancé : `.\.venv\Scripts\python.exe scripts\smoke_test.py`. L'option `--live` envoie en plus les deux premiers messages et consomme le quota.

## Comment améliorer l'antifraude avec des données

Aucune détection par apprentissage dans cette version. Chaque alerte vient d'une règle et de faits observés. Le journal JSONL (`data/`, ignoré par Git) enregistre l'identifiant de dossier, la règle, la sévérité et les faits. Il ne stocke pas de donnée personnelle.

Un financeur ou un administrateur enregistre ensuite `confirmed`, `false_alarm` ou `needs_investigation`. `scripts/export_anomaly_dataset.py` n'exporte que ces lignes. C'est la matière pour ajuster les seuils, puis, plus tard seulement, pour évaluer un modèle. Talk ia ne prend pas la décision à la place de l'humain.

## Variables `.env`

`GEMINI_API_KEY`, `TALK_IA_MODEL_NAME`, `INTERNAL_API_KEY`, `IDENTITY_SIGNING_SECRET`, `IDENTITY_SIGNING_SECRET_PREVIOUS`, `IDENTITY_ISSUER`, `IDENTITY_AUDIENCE`, `IDENTITY_MAX_TTL_SECONDS`, `IDENTITY_CLOCK_SKEW_SECONDS`, `BACKEND_API_KEY`, `BACKEND_BASE_URL`, `RATE_LIMIT_PER_MINUTE`, `SESSION_TTL_SECONDS`, `MAX_MESSAGE_CHARS`, `MAX_HISTORY_MESSAGES`, `MAX_TOOL_ITERATIONS`, `LLM_TIMEOUT_SECONDS`, `MAX_ATTACHMENT_BYTES`, `SOLANA_RPC_URL`, `SOLANA_NETWORK`, `SOLANA_TIMEOUT_SECONDS`, `DEMO_MODE`, `AMOUNT_TOLERANCE`, `ANOMALY_JOURNAL_PATH`, `CONFIDENCE_THRESHOLD`.

`INTERNAL_API_KEY=<générer une valeur aléatoire>`. `IDENTITY_SIGNING_SECRET=<générer une valeur aléatoire>`. `GEMINI_API_KEY=<clé fournie à part>`. `BACKEND_API_KEY` reste vide tant que le backend n'est pas branché. Aucune de ces valeurs ne va dans Git.

## Hors de cette version

OCR, vision, analyse financière, voix, envoi d'emails et de SMS, écriture Solana, mémoire persistante des conversations, connexion réelle au backend.
