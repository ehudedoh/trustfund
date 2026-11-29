# TALK IA — Assistant intelligent de TrustFund

**TALK IA** est le service d'intelligence artificielle de la plateforme **TrustFund**, développé dans le cadre du hackathon DevSpark.

Son rôle est d'accompagner les utilisateurs dans la compréhension et le suivi des projets financés, de consulter les informations disponibles, d'exploiter la documentation technique et métier, et de signaler des anomalies potentielles de manière explicable.

Cette première version dispose d'un agent conversationnel, d'un système de recherche documentaire (RAG), d'outils de consultation Solana en lecture seule et d'un moteur de détection d'anomalies basé sur des règles.

TALK IA ne signe aucune transaction, ne débloque aucun fonds, ne calcule aucun score de confiance et n'accuse personne.

---

## 1. Installation

### Prérequis

- Python 3.11 ou supérieur.
- Windows et PowerShell (les autres environnements peuvent également être utilisés avec les adaptations nécessaires).
- Une clé API Gemini pour les appels réels au modèle.

Depuis le dossier du projet :

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Si l'activation de l'environnement virtuel est bloquée :

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\.venv\Scripts\Activate.ps1
```

Renseigner ensuite les variables nécessaires dans `.env`.

Les secrets doivent être générés et conservés localement. Le fichier `.env` ne doit jamais être commité.

`DEMO_MODE` reste à `false` par défaut.

---

## 2. Lancement

Activer l'environnement virtuel :

```powershell
.\.venv\Scripts\Activate.ps1
```

Démarrer le serveur FastAPI :

```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Si le port 8000 est occupé, utiliser le port 8001.

Documentation interactive :

```text
http://127.0.0.1:8000/docs
```

Vérification de l'état du service :

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
```

### Endpoint principal

```text
POST /api/v1/chat
```

Le chat nécessite deux en-têtes :

- `X-Internal-Key` : clé interne du service.
- `X-User-Identity` : jeton d'identité signé par le backend.

Le jeton contient notamment les informations suivantes :

- `iss`
- `aud`
- `iat`
- `exp`
- `user_id`
- `role`
- `dossier_ids`

Le corps de la requête ne permet pas à l'utilisateur de définir lui-même son rôle ou son identité.

Voir `docs/backend_contract.md` pour le contrat d'intégration.

---

## 3. Modèle d'intelligence artificielle

Le moteur conversationnel utilise **Gemini**, via le SDK `google-genai` et une interface indépendante `LLMProvider`.

Le modèle actuellement retenu pour les tests fonctionnels est :

```env
TALK_IA_MODEL_NAME=gemini-3.5-flash
```

Le nom du modèle est configurable à travers la variable `TALK_IA_MODEL_NAME`.

Gemini intervient principalement pour :

- Comprendre les demandes formulées en français.
- Produire des réponses conversationnelles.
- Exploiter les informations documentaires récupérées.
- Décider de l'utilisation des outils disponibles.
- Expliquer les résultats des consultations et des analyses.

Les règles de sécurité et les autorisations ne dépendent pas uniquement du modèle. Elles sont appliquées par le code du service et le backend.

---

## 4. Architecture générale

```text
                    PLATEFORME TRUSTFUND
                            |
                            |
                       API FastAPI
                            |
             /health /api/v1/chat /events
                            |
                            |
                    ORCHESTRATEUR TALK IA
                            |
              +-------------+-------------+
              |                           |
       AGENT CONVERSATIONNEL        AGENT ANTIFRAUDE
              |                           |
       Gemini + outils                Règles R01 à R07
              |                           |
              +-------------+-------------+
                            |
                  SERVICES DOCUMENTAIRES
                            |
               +------------+------------+
               |            |            |
              RAG        SolanaReader   Journal
               |            |            |
          Documents      Lecture       Anomalies
          TrustFund      blockchain    explicables
          Juridiques
          Techniques
                            |
                       BACKEND
                    (not_connected)
```

### Composants principaux

| Composant | Responsabilité |
|---|---|
| API FastAPI | Exposition des endpoints |
| Orchestrateur | Sélectionne et coordonne les agents |
| Agent conversationnel | Dialogue et utilisation des outils |
| Agent antifraude | Détection d'anomalies par règles |
| RAG | Recherche dans les documents |
| SolanaReader | Consultation de données blockchain |
| Journal d'anomalies | Conservation des alertes et décisions |
| BackendClient | Préparation de la communication avec TrustFund |

### Sécurité et responsabilités

TALK IA est un assistant d'aide à l'analyse. Il ne possède pas le pouvoir de prendre des décisions financières.

- Le backend reste responsable des utilisateurs, des rôles, des projets et des autorisations.
- Solana fournit les informations relatives aux transactions et aux états on-chain.
- Les documents personnels et justificatifs ne doivent pas être exposés inutilement sur la blockchain.
- Les décisions financières nécessitent les autorisations et validations prévues par TrustFund.
- Une anomalie détectée ne constitue pas une preuve de fraude.

---

## 5. Recherche documentaire (RAG)

TALK IA intègre un système de recherche documentaire permettant de consulter plusieurs catégories de connaissances.

### Collections disponibles

**Collection métier TrustFund**

- `Guide_complet_TrustFund_pour_Lia.pdf`
- `Cahier_des_charges_tracabilite_fonds.pdf`
- `TrustFund_Cas_d_usage.docx`

Cette collection permet de comprendre les règles métier, les processus de financement et les scénarios du projet.

**Collection juridique**

Répertoire :

```text
knowledge_sources/legal/
```

Elle contient les documents juridiques et réglementaires, y compris ceux organisés dans des sous-dossiers.

**Collection technique Solana**

Répertoire :

```text
knowledge_sources/solana_technical/
```

Elle contient la documentation technique relative aux comptes, transactions, instructions et tokens SPL, notamment Token-2022 et des rapports d'audit de sécurité.

Ces collections restent séparées afin d'éviter de confondre une recommandation métier, une règle juridique et une information technique.

### Améliorations de la recherche

Le système utilise une recherche lexicale basée sur un classement de type BM25/TF-IDF, avec des mécanismes d'expansion de termes pour améliorer la correspondance entre les formulations françaises et les documents techniques en anglais.

Le routage des questions distingue notamment :

- Les questions métier TrustFund.
- Les questions juridiques.
- Les questions techniques Solana.

Les requêtes portant sur Token-2022 sont également prises en compte dans le routage Solana.

La recherche peut citer le document, la section et la page correspondants lorsqu'ils sont disponibles.

### Ingestion des documents

Les formats pris en charge comprennent :

- PDF
- DOCX
- Markdown
- TXT
- HTML

Les documents placés dans `knowledge_sources/` sont pris en compte lors de la construction de la base documentaire au démarrage.

Pour enrichir les passages avec des embeddings Gemini :

```powershell
.\.venv\Scripts\python.exe scripts\build_knowledge_index.py
```

Cette opération ne traite que les passages nouveaux ou modifiés lorsque les mécanismes de détection de changements le permettent.

Sans embeddings, la recherche lexicale reste disponible.

### Limites de l'extraction documentaire

Un PDF scanné ou illisible ne peut pas être correctement exploité sans OCR.

Pour les documents nécessitant une reconnaissance de texte, l'environnement doit disposer de :

- Tesseract OCR.
- La langue française `fra`.
- PyMuPDF pour le rendu des pages.

Un document non exploitable est signalé et n'est pas considéré comme une source fiable.

### Gestion des divergences

Lorsque plusieurs documents présentent des informations contradictoires, Lia doit signaler les divergences au lieu d'inventer une règle définitive.

Exemples de sujets nécessitant une clarification :

- Formule du score de confiance de 80 %.
- Gestion du gel d'un litige.
- Destinataire exact d'un paiement.
- Signature d'une attestation par Lia.

Le système conserve les sources et les notices associées aux réponses documentaires.

Le journal `data/answers.jsonl` conserve les questions, réponses et sources, sans enregistrer l'identifiant utilisateur.

---

## 6. Agents et fonctionnalités

| Agent | État | Fonction |
|---|---|---|
| Orchestrateur | Actif | Coordonne les agents |
| Conversationnel | Actif | Dialogue avec Gemini et utilise les outils |
| Antifraude | Actif | Détecte des anomalies avec les règles R01 à R07 |
| Documentaire spécialisé | Désactivé | Analyse des justificatifs soumis |
| Vision | Désactivé | Analyse des photos et images soumises |
| Financier | Désactivé | Analyse financière avancée |

**Important :** le RAG documentaire est déjà utilisé par l'agent conversationnel. L'agent documentaire spécialisé, lui, n'est pas encore activé pour analyser automatiquement les justificatifs transmis par les utilisateurs.

---

## 7. Outils disponibles

| Outil | État |
|---|---|
| `get_project_details` | `not_connected` sans backend |
| `get_funding_status` | `not_connected` sans backend |
| `get_project_budget` | `not_connected` sans backend |
| `get_submitted_proofs` | `not_connected` sans backend |
| `get_payment_transaction` | `not_connected` sans backend |
| `verify_transaction_onchain` | Implémenté, lecture seule |
| `check_anomalies` | Implémenté pour financeur et administrateur |
| `analyze_receipt` | `not_available` |
| `compare_expenses` | `not_connected` |
| `generate_verification_report` | `not_connected` |
| `draft_notification` | Prépare un texte, sans envoi |

Le contrat d'intégration avec le backend est disponible dans :

```text
docs/backend_contract.md
```

Guide de branchement :

```text
docs/README_BACKEND.md
```

---

## 8. Détection des anomalies

La première version de l'antifraude repose sur des règles explicables R01 à R07.

Elle permet de détecter des situations potentiellement anormales à partir des informations disponibles.

Les alertes sont accompagnées de faits observés et d'explications.

Le système ne prétend pas déterminer automatiquement qu'une personne est coupable de fraude.

### Validation humaine

Un financeur ou un administrateur autorisé peut enregistrer une décision :

- `confirmed`
- `false_alarm`
- `needs_investigation`

Ces décisions permettent de constituer progressivement un jeu de données exploitable pour évaluer et améliorer les règles.

Export des données validées :

```powershell
.\.venv\Scripts\python.exe scripts\export_anomaly_dataset.py
```

À ce stade, aucune détection antifraude par apprentissage automatique n'est activée.

---

## 9. Mode démo

Le mode démo est désactivé par défaut :

```env
DEMO_MODE=false
```

Il peut être activé volontairement pour présenter des scénarios fictifs.

Lorsque le mode démo est actif :

- `/health` indique que le mode démo est activé.
- `is_demo` vaut `true`.
- Les réponses sont identifiées comme fictives.

Dossiers de démonstration :

| Dossier | Scénario |
|---|---|
| `demo-event` | Sponsoring d'un événement |
| `demo-ferme` | Financement d'une récolte |
| `demo-campus` | Financement d'une école avec des écarts fictifs |

Le mode démo ne peut pas être activé simplement par un message utilisateur.

---

## 10. Tests

Les tests automatisés ne nécessitent ni Gemini ni une connexion Solana réelle pour les scénarios unitaires.

Exécuter :

```powershell
.\.venv\Scripts\python.exe -m pytest
```

Les tests d'intégration sont séparés :

```powershell
.\.venv\Scripts\python.exe -m pytest -m integration
```

Évaluation des scénarios :

```powershell
.\.venv\Scripts\python.exe scripts\eval_scenarios.py
```

Liste des modèles Gemini disponibles :

```powershell
.\.venv\Scripts\python.exe scripts\list_gemini_models.py
```

Test rapide du service :

```powershell
.\.venv\Scripts\python.exe scripts\smoke_test.py
```

Les appels réels peuvent consommer du quota API et doivent être lancés séparément.

---

## 11. Variables d'environnement

Les principales variables de configuration sont :

```env
GEMINI_API_KEY=
TALK_IA_MODEL_NAME=gemini-3.5-flash

INTERNAL_API_KEY=
IDENTITY_SIGNING_SECRET=
IDENTITY_SIGNING_SECRET_PREVIOUS=

IDENTITY_ISSUER=
IDENTITY_AUDIENCE=
IDENTITY_MAX_TTL_SECONDS=
IDENTITY_CLOCK_SKEW_SECONDS=

BACKEND_API_KEY=
BACKEND_BASE_URL=

RATE_LIMIT_PER_MINUTE=
SESSION_TTL_SECONDS=
MAX_MESSAGE_CHARS=
MAX_HISTORY_MESSAGES=
MAX_TOOL_ITERATIONS=
LLM_TIMEOUT_SECONDS=
MAX_ATTACHMENT_BYTES=

SOLANA_RPC_URL=
SOLANA_NETWORK=
SOLANA_TIMEOUT_SECONDS=

DEMO_MODE=false
AMOUNT_TOLERANCE=
ANOMALY_JOURNAL_PATH=
CONFIDENCE_THRESHOLD=
```

Les valeurs réelles doivent être configurées dans `.env`, qui doit rester ignoré par Git.

`BACKEND_API_KEY` reste vide tant que le backend n'est pas connecté.

---

## 12. Fonctionnalités prévues

Les prochaines évolutions de TALK IA concernent notamment :

### Analyse documentaire et vision

- Lecture automatique de factures et reçus.
- Extraction des montants, dates et fournisseurs.
- Analyse des justificatifs PDF et images.
- Description des photos de réalisation des projets.
- Comparaison des dépenses déclarées avec les budgets autorisés.
- Signalement des incohérences et informations manquantes.

### Intelligence antifraude

- Exploitation du journal des anomalies validées.
- Constitution d'un jeu de données fiable.
- Évaluation de modèles de détection.
- Amélioration progressive des règles et des seuils.

### Intégrations

- Connexion réelle au backend TrustFund.
- Génération de rapports de vérification.
- Préparation de notifications.
- Canaux vocaux, email et SMS.

Ces fonctionnalités ne doivent pas être considérées comme opérationnelles tant que leur implémentation et leurs tests ne sont pas validés.

---

## 13. Hors de cette version

Les fonctionnalités suivantes ne sont pas encore disponibles dans cette version :

- Analyse automatique des justificatifs transmis par les utilisateurs.
- Vision par ordinateur pour les photos des projets.
- Analyse financière avancée.
- Connexion réelle au backend TrustFund.
- Écriture ou signature de transactions Solana.
- Déblocage automatique des fonds.
- Envoi réel d'emails et de SMS.
- Interaction vocale.
- Mémoire persistante des conversations.
- Détection antifraude basée sur un modèle entraîné.

---

## 14. Philosophie du projet

TALK IA est conçu comme un assistant intelligent, explicable et sécurisé.

Son objectif est d'aider les acteurs de TrustFund à mieux comprendre les informations disponibles, à suivre les financements et à identifier les situations nécessitant une vérification humaine.

**L'IA assiste. Le backend contrôle. La blockchain trace. L'humain décide.**
