# TRUSTFUND — CAHIER DES CHARGES TECHNIQUE DU BACKEND

**Projet :** TrustFund  
**Événement :** Dev3pack Global Solana Hackathon 2026  
**Période :** 27–29 novembre 2026  
**Responsable :** Équipe Backend  
**Version :** 1.0  
**Statut :** Spécification de développement du MVP

---

# 1. PRÉSENTATION ET OBJECTIF

## 1.1 Présentation

TrustFund est une plateforme de financement de petits projets permettant à un financeur de financer un projet par tranches et de s'assurer que les fonds sont utilisés conformément à leur destination.

Le système repose sur trois principes :

- Le bénéficiaire ne reçoit jamais directement les fonds.
- Chaque paiement est conditionné par la vérification d'une preuve d'utilisation.
- Le fournisseur reçoit directement le paiement lorsque les conditions sont satisfaites.

Le backend constitue le cœur fonctionnel de TrustFund. Il coordonne les utilisateurs, les données, les preuves, le système de vérification Lia, les transactions blockchain et les notifications.

## 1.2 Objectif du backend

Développer une API REST sécurisée avec FastAPI, connectée à Supabase et à Solana, permettant au frontend React de communiquer avec l'ensemble des services de TrustFund.

Le backend doit notamment :

1. Authentifier les utilisateurs.
2. Gérer les rôles et les permissions.
3. Créer et gérer les projets.
4. Gérer les fournisseurs et les tranches de financement.
5. Recevoir et stocker les preuves photographiques.
6. Vérifier les preuves avec Lia.
7. Communiquer avec le programme Anchor sur Solana.
8. Enregistrer et suivre les transactions.
9. Générer des résumés vocaux avec ElevenLabs.
10. Enregistrer les actions importantes dans un journal d'audit.

## 1.3 Périmètre

Le backend doit être développé pour le MVP du hackathon.

Tous les transferts de démonstration doivent être réalisés sur Solana Devnet avec des USDC de test.

Les paiements Mobile Money réels, le déploiement Mainnet et l'entraînement personnalisé des modèles d'IA ne font pas partie du MVP.

---

# 2. ARCHITECTURE TECHNIQUE

## 2.1 Technologies retenues

| Élément | Technologie |
|---|---|
| Langage | Python |
| Framework API | FastAPI |
| Validation des données | Pydantic |
| Base de données | Supabase PostgreSQL |
| Authentification | Supabase Auth |
| Stockage des preuves | Supabase Storage |
| Blockchain | Solana Devnet |
| Smart contract | Anchor / Rust |
| Communication Solana | solana-py |
| IA | Service Lia modulaire |
| OCR | Moteur OCR intégrable |
| Détection de doublons | imagehash / pHash |
| Synthèse vocale | ElevenLabs API |
| Documentation API | Swagger / OpenAPI |

Les dépendances exactes devront être vérifiées au moment de l'installation et les versions compatibles devront être fixées dans les fichiers de dépendances.

## 2.2 Architecture générale

Le fonctionnement doit suivre cette architecture :

FRONTEND REACT
    |
    | Requêtes HTTP / JSON / multipart
    v
FASTAPI BACKEND
    |
    +---- Authentification et autorisations
    |
    +---- Gestion des projets
    |
    +---- Gestion des preuves
    |
    +---- Service Lia
    |
    +---- Service Solana
    |
    +---- Service ElevenLabs
    |
    +---- Notifications et audit
    |
    +---- SUPABASE
    |       |
    |       +---- PostgreSQL
    |       +---- Supabase Auth
    |       +---- Supabase Storage
    |
    +---- SOLANA DEVNET
    |       |
    |       +---- Programme Anchor
    |       +---- Coffres PDA
    |       +---- USDC SPL
    |
    +---- ELEVENLABS API

Le frontend ne doit jamais accéder directement aux clés privées du backend, à la clé de signature Lia ou à la clé API ElevenLabs.

## 2.3 Principes d'architecture

- Séparer les routes HTTP de la logique métier.
- Séparer les services externes de la logique métier.
- Centraliser les configurations et les secrets.
- Utiliser des schémas Pydantic pour les entrées et les sorties.
- Prévoir des gestionnaires d'erreurs cohérents.
- Éviter de mélanger les opérations Supabase, Solana et ElevenLabs dans les routes.
- Rendre les services facilement testables et remplaçables.

---

# 3. ORGANISATION DU PROJET

Créer la structure suivante :

backend/
│
├── app/
│   ├── main.py
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   ├── dependencies.py
│   │   └── exceptions.py
│   │
│   ├── api/
│   │   └── v1/
│   │       ├── router.py
│   │       └── endpoints/
│   │           ├── auth.py
│   │           ├── profiles.py
│   │           ├── projects.py
│   │           ├── suppliers.py
│   │           ├── tranches.py
│   │           ├── proofs.py
│   │           ├── lia.py
│   │           ├── transactions.py
│   │           ├── blockchain.py
│   │           ├── notifications.py
│   │           └── admin.py
│   │
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── profile.py
│   │   ├── project.py
│   │   ├── supplier.py
│   │   ├── tranche.py
│   │   ├── proof.py
│   │   ├── transaction.py
│   │   └── common.py
│   │
│   ├── services/
│   │   ├── supabase_service.py
│   │   ├── auth_service.py
│   │   ├── project_service.py
│   │   ├── supplier_service.py
│   │   ├── proof_service.py
│   │   ├── lia_service.py
│   │   ├── fraud_detection_service.py
│   │   ├── ocr_service.py
│   │   ├── solana_service.py
│   │   ├── transaction_service.py
│   │   ├── elevenlabs_service.py
│   │   └── notification_service.py
│   │
│   ├── models/
│   │   └── enums.py
│   │
│   └── utils/
│       ├── hashing.py
│       ├── geo.py
│       ├── currency.py
│       └── validators.py
│
├── tests/
│   ├── test_auth.py
│   ├── test_projects.py
│   ├── test_proofs.py
│   ├── test_lia.py
│   ├── test_transactions.py
│   └── test_permissions.py
│
├── scripts/
│   └── init_admin.py
│
├── .env.example
├── .gitignore
├── requirements.txt
├── README.md
└── BACKEND_SPEC.md

La structure peut être adaptée si une meilleure organisation est justifiée, mais les responsabilités doivent rester séparées.

---

# 4. CONFIGURATION ET ENVIRONNEMENT

Créer un fichier `.env.example` contenant les variables suivantes :

APP_NAME=TrustFund API
APP_ENV=development
APP_DEBUG=true
API_V1_PREFIX=/api/v1

FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000

SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_JWT_SECRET=

SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_NETWORK=devnet
SOLANA_PROGRAM_ID=
SOLANA_USDC_MINT=
SOLANA_LIA_KEYPAIR=

ELEVENLABS_API_KEY=
ELEVENLABS_VOICE_ID=
ELEVENLABS_MODEL_ID=

LIA_PROVIDER=
LIA_API_KEY=
LIA_MODEL=

Ne jamais publier le véritable fichier `.env`.

La clé Supabase Service Role, les clés Solana et la clé ElevenLabs doivent rester exclusivement côté serveur.

Ne jamais exposer ces secrets dans les réponses API, les logs ou le dépôt GitHub.

---

# 5. AUTHENTIFICATION ET GESTION DES RÔLES

## 5.1 Authentification

Utiliser Supabase Auth pour l'inscription et la connexion.

Le frontend utilise Supabase Auth pour obtenir un access token JWT.

Il transmet ensuite ce token au backend dans l'en-tête :

Authorization: Bearer <access_token>

FastAPI doit vérifier la signature, l'expiration et les informations du JWT à l'aide de la configuration Supabase appropriée.

Ne jamais considérer un identifiant utilisateur transmis dans le corps d'une requête comme une preuve d'identité.

L'identité doit être extraite du token vérifié.

## 5.2 Rôles

Prévoir quatre rôles :

- beneficiary : bénéficiaire.
- sponsor : financeur.
- supplier : fournisseur.
- admin : administrateur / auditeur.

Lia n'est pas un utilisateur humain : son identité est représentée par une autorité de signature serveur dédiée.

## 5.3 Permissions

### Bénéficiaire

Peut :
- Consulter son profil.
- Créer une demande de projet.
- Consulter ses projets.
- Soumettre des preuves.
- Consulter les décisions de Lia.
- Consulter l'historique de son projet.

Ne peut pas :
- Recevoir les fonds dans son portefeuille.
- Modifier un score Lia.
- Valider son propre paiement.
- Soumettre une preuve pour un autre bénéficiaire.

### Financeur

Peut :
- Consulter les projets disponibles.
- Financer un projet.
- Consulter les preuves.
- Consulter les analyses Lia.
- Approuver une tranche.
- Consulter ses transactions.
- Annuler un projet lorsque les conditions du programme le permettent.

### Fournisseur

Peut :
- Consulter ses informations.
- Consulter les commandes ou tranches qui lui sont associées.
- Confirmer une livraison.
- Consulter les paiements reçus.

Ne peut pas :
- Modifier un montant déjà enregistré.
- Modifier une preuve.
- Recevoir un paiement s'il n'est pas autorisé pour la tranche.

### Administrateur

Peut :
- Consulter les utilisateurs et projets.
- Gérer la liste blanche des fournisseurs.
- Examiner les preuves nécessitant une revue.
- Consulter les alertes de fraude.
- Consulter les journaux d'audit.

Ne peut pas modifier rétroactivement une transaction blockchain confirmée.

---

# 6. BASE DE DONNÉES SUPABASE

Créer les tables suivantes dans PostgreSQL.

Toutes les tables doivent utiliser des identifiants UUID, sauf les données qui nécessitent un identifiant technique particulier.

## 6.1 profiles

Informations complémentaires des utilisateurs Supabase Auth.

Champs :
- id : UUID, clé primaire, référence vers auth.users.
- full_name : TEXT.
- phone : TEXT, nullable.
- role : TEXT, valeur contrôlée.
- avatar_url : TEXT, nullable.
- created_at : TIMESTAMPTZ.
- updated_at : TIMESTAMPTZ.

## 6.2 projects

Informations des projets financés.

Champs :
- id : UUID, clé primaire.
- beneficiary_id : UUID, référence profiles.
- sponsor_id : UUID, nullable avant financement.
- title : TEXT.
- description : TEXT.
- category : TEXT.
- location_name : TEXT.
- latitude : DOUBLE PRECISION.
- longitude : DOUBLE PRECISION.
- geofence_radius_m : INTEGER, valeur initiale 200.
- requested_amount : NUMERIC.
- currency : TEXT, valeur initiale USDC.
- displayed_currency : TEXT, valeur FCFA.
- total_funded : NUMERIC.
- status : TEXT.
- solana_project_pda : TEXT, nullable.
- created_at : TIMESTAMPTZ.
- updated_at : TIMESTAMPTZ.

Statuts possibles :
- draft
- pending_review
- approved
- funded
- active
- completed
- cancelled
- rejected

## 6.3 suppliers

Liste des fournisseurs.

Champs :
- id : UUID.
- name : TEXT.
- phone : TEXT.
- category : TEXT.
- wallet_address : TEXT.
- is_verified : BOOLEAN.
- is_active : BOOLEAN.
- verification_method : TEXT.
- created_at : TIMESTAMPTZ.

## 6.4 project_suppliers

Liste blanche des fournisseurs autorisés pour un projet.

Champs :
- id : UUID.
- project_id : UUID.
- supplier_id : UUID.
- approved_by : UUID.
- created_at : TIMESTAMPTZ.

Une contrainte UNIQUE doit empêcher l'ajout deux fois du même fournisseur à un même projet.

## 6.5 tranches

Informations des tranches de financement.

Champs :
- id : UUID.
- project_id : UUID.
- supplier_id : UUID.
- tranche_number : INTEGER.
- description : TEXT.
- amount : NUMERIC.
- currency : TEXT.
- status : TEXT.
- due_date : TIMESTAMPTZ, nullable.
- solana_proof_pda : TEXT, nullable.
- created_at : TIMESTAMPTZ.
- updated_at : TIMESTAMPTZ.

Statuts :
- pending
- awaiting_proof
- proof_submitted
- under_review
- approved
- released
- rejected
- cancelled

## 6.6 proofs

Informations sur les preuves.

Champs :
- id : UUID.
- tranche_id : UUID.
- beneficiary_id : UUID.
- storage_path : TEXT.
- file_sha256 : TEXT.
- perceptual_hash : TEXT.
- proof_hash : TEXT.
- latitude : DOUBLE PRECISION.
- longitude : DOUBLE PRECISION.
- captured_at : TIMESTAMPTZ.
- received_at : TIMESTAMPTZ.
- capture_source : TEXT.
- device_id : TEXT, nullable.
- status : TEXT.
- lia_score : INTEGER, nullable.
- lia_decision : TEXT, nullable.
- lia_report : JSONB, nullable.
- solana_proof_pda : TEXT, nullable.
- created_at : TIMESTAMPTZ.

Statuts :
- pending
- processing
- approved
- manual_review
- rejected
- failed

Les photos doivent être conservées dans un bucket privé Supabase Storage.

Ne pas enregistrer les fichiers image directement dans PostgreSQL.

## 6.7 transactions

Historique des opérations financières et blockchain.

Champs :
- id : UUID.
- project_id : UUID.
- tranche_id : UUID, nullable.
- sponsor_id : UUID, nullable.
- supplier_id : UUID, nullable.
- transaction_type : TEXT.
- amount : NUMERIC.
- currency : TEXT.
- displayed_amount_fcfa : NUMERIC, nullable.
- solana_signature : TEXT, nullable.
- source_wallet : TEXT, nullable.
- destination_wallet : TEXT, nullable.
- status : TEXT.
- confirmed_at : TIMESTAMPTZ, nullable.
- metadata : JSONB.
- created_at : TIMESTAMPTZ.

Types :
- deposit
- release
- refund

Statuts :
- pending
- submitted
- confirmed
- failed

Une signature Solana ne doit pas être considérée comme confirmée uniquement parce que l'envoi RPC a réussi.

## 6.8 audit_logs

Journal des actions importantes.

Champs :
- id : UUID.
- actor_id : UUID, nullable.
- actor_role : TEXT.
- action : TEXT.
- resource_type : TEXT.
- resource_id : UUID, nullable.
- metadata : JSONB.
- ip_address : TEXT, nullable.
- created_at : TIMESTAMPTZ.

## 6.9 notifications

Champs :
- id : UUID.
- user_id : UUID.
- title : TEXT.
- message : TEXT.
- type : TEXT.
- is_read : BOOLEAN.
- related_resource_id : UUID, nullable.
- created_at : TIMESTAMPTZ.

## 6.10 Règles Supabase

Activer Row Level Security (RLS) sur les tables contenant des données utilisateurs.

Définir des politiques garantissant que :
- Un bénéficiaire ne consulte que ses données autorisées.
- Un financeur ne consulte que les projets et opérations auxquels il a accès.
- Un fournisseur ne consulte que ses commandes et paiements.
- Les administrateurs ont des permissions adaptées à leur rôle.

Les opérations privilégiées doivent être réalisées côté backend après vérification des permissions.

La clé Service Role ne doit jamais être envoyée au frontend.

Créer les migrations SQL et les conserver dans le dépôt GitHub.

---

# 7. API REST

Toutes les routes doivent être préfixées par :

/api/v1

Les réponses doivent utiliser JSON, sauf les routes d'upload et de téléchargement de fichiers.

## 7.1 Santé de l'application

GET /health

Réponse :

{
  "status": "ok",
  "service": "TrustFund API"
}

## 7.2 Profils

GET /profiles/me

Retourne le profil de l'utilisateur connecté.

PATCH /profiles/me

Permet de modifier les champs de profil autorisés.

## 7.3 Projets

POST /projects

Crée une demande de projet.

GET /projects

Liste les projets accessibles à l'utilisateur, avec filtres et pagination.

GET /projects/{project_id}

Retourne le détail d'un projet.

PATCH /projects/{project_id}

Modifie les champs autorisés selon le rôle et le statut du projet.

POST /projects/{project_id}/fund

Prépare ou initie le financement du projet.

Le backend doit vérifier les montants, les permissions, le statut du projet et les conditions du programme avant de préparer la transaction blockchain.

## 7.4 Fournisseurs

GET /suppliers

Liste les fournisseurs accessibles.

POST /suppliers

Crée une fiche fournisseur, sous réserve des permissions.

GET /suppliers/{supplier_id}

Retourne un fournisseur.

POST /projects/{project_id}/suppliers

Ajoute un fournisseur à la liste blanche du projet.

DELETE /projects/{project_id}/suppliers/{supplier_id}

Retire un fournisseur de la liste blanche si aucune règle métier ne l'interdit.

## 7.5 Tranches

POST /projects/{project_id}/tranches

Crée une tranche de financement.

GET /projects/{project_id}/tranches

Retourne les tranches d'un projet.

GET /tranches/{tranche_id}

Retourne les détails d'une tranche.

Les validations doivent empêcher les montants incohérents et les modifications non autorisées après financement.

## 7.6 Preuves

POST /proofs

Content-Type : multipart/form-data

Champs :
- tranche_id
- image
- latitude
- longitude
- captured_at
- capture_source
- device_id, facultatif

Le backend doit :
1. Authentifier le bénéficiaire.
2. Vérifier son accès à la tranche.
3. Vérifier le statut de la tranche.
4. Valider le type MIME et la taille de l'image.
5. Calculer SHA-256.
6. Calculer pHash.
7. Rechercher les doublons.
8. Vérifier la position GPS et le géorepérage.
9. Enregistrer l'image dans Supabase Storage privé.
10. Enregistrer les métadonnées dans Supabase.
11. Déclencher le processus Lia.

Réponse :

{
  "success": true,
  "proof_id": "UUID",
  "status": "processing",
  "message": "Preuve reçue et envoyée en vérification."
}

GET /proofs/{proof_id}

Retourne les détails accessibles de la preuve.

GET /tranches/{tranche_id}/proofs

Retourne les preuves d'une tranche.

GET /proofs/{proof_id}/report

Retourne le rapport de vérification Lia.

POST /proofs/{proof_id}/review

Permet à un administrateur de traiter une preuve en revue manuelle.

## 7.7 Lia

GET /lia/proofs/{proof_id}/analysis

Retourne l'analyse existante.

POST /lia/proofs/{proof_id}/analyze

Déclenche ou relance une analyse, uniquement selon les permissions et les règles de sécurité.

L'analyse ne doit pas être relancée sans contrôle pour éviter les coûts et les traitements en double.

## 7.8 Transactions

GET /transactions

Historique des transactions accessibles à l'utilisateur.

GET /transactions/{transaction_id}

Détails d'une transaction.

GET /transactions/{transaction_id}/audio

Récupère ou génère le résumé audio de la transaction.

POST /transactions/{transaction_id}/audio

Génère le résumé vocal si les conditions sont réunies.

GET /transactions/{transaction_id}/verify

Vérifie l'état de confirmation de la transaction sur Solana.

## 7.9 Blockchain

POST /blockchain/projects/{project_id}/create

Prépare la création du projet on-chain.

POST /blockchain/projects/{project_id}/deposit

Prépare le dépôt de fonds.

POST /blockchain/proofs/{proof_id}/submit

Prépare l'enregistrement de la preuve on-chain.

POST /blockchain/proofs/{proof_id}/attest

Permet à l'autorité Lia de signer l'attestation du score.

POST /blockchain/tranches/{tranche_id}/approve

Prépare l'approbation du financeur.

POST /blockchain/tranches/{tranche_id}/release

Déclenche ou prépare la libération de la tranche selon les signatures et règles du programme.

POST /blockchain/projects/{project_id}/refund

Prépare l'annulation et le remboursement du solde restant.

Ces routes doivent correspondre exactement aux capacités du programme Anchor réellement déployé.

Ne jamais simuler une transaction réussie si elle n'existe pas sur Solana.

---

# 8. SERVICE LIA — VÉRIFICATION DES PREUVES

## 8.1 Objectif

Lia est le service chargé d'évaluer si une preuve correspond réellement à l'utilisation prévue des fonds.

Lia doit retourner :
- Un score sur 100.
- Une décision.
- Les raisons de cette décision.
- Les éventuelles règles bloquantes.
- Les éléments détectés par les différents contrôles.

## 8.2 Critères de notation

| Critère | Points |
|---|---:|
| Lieu | 25 |
| Reçu | 25 |
| Contexte | 20 |
| Temps | 15 |
| Image | 15 |
| Total | 100 |

### Lieu

Vérifier que les coordonnées GPS sont dans le géorepérage du projet.

Rayon de référence : 200 mètres.

### Reçu

Utiliser l'OCR pour extraire :
- Le fournisseur.
- Le montant.
- La date.

Comparer ces informations aux données de la tranche.

### Contexte

Vérifier que l'image correspond à l'activité prévue.

Exemple : une tranche destinée à l'achat de semences doit être justifiée par une preuve cohérente avec cet achat.

### Temps

Vérifier que la date et l'heure correspondent au calendrier de la tranche.

### Image

Analyser :
- La qualité.
- Les signes de retouche.
- Les doublons.
- Les incohérences.
- Les signaux éventuels d'image générée par IA.

Un détecteur d'images générées par IA ne doit jamais constituer à lui seul un motif de refus.

## 8.3 Règles bloquantes

Les règles suivantes entraînent un refus immédiat :

- Hash déjà utilisé.
- Image importée au lieu d'une capture autorisée dans l'application.
- Position hors du géorepérage de 200 mètres.
- Position simulée détectée.

La provenance de la capture doit être considérée avec prudence : une API backend ne peut pas prouver à elle seule qu'une photo vient réellement de la caméra native. Le frontend doit appliquer les restrictions de capture, et le backend doit vérifier les métadonnées et les signaux disponibles. Ne jamais présenter un simple champ `capture_source` comme une preuve cryptographique.

## 8.4 Décisions

Pour le MVP, uniformiser la règle à 80 points ou plus :

- Score ≥ 80 : éligible à l'approbation du financeur.
- Score de 50 à 79 : revue manuelle par l'administrateur et/ou le financeur selon le processus retenu.
- Score < 50 : refus.

Le score ne libère jamais l'argent seul.

La signature du financeur reste obligatoire.

## 8.5 Format de réponse Lia

{
  "proof_id": "UUID",
  "score": 92,
  "decision": "eligible",
  "blocking_flags": [],
  "criteria": {
    "location": {
      "score": 25,
      "max": 25,
      "status": "passed"
    },
    "receipt": {
      "score": 22,
      "max": 25,
      "status": "passed"
    },
    "context": {
      "score": 20,
      "max": 20,
      "status": "passed"
    },
    "time": {
      "score": 15,
      "max": 15,
      "status": "passed"
    },
    "image": {
      "score": 10,
      "max": 15,
      "status": "warning"
    }
  },
  "reasons": [
    "Position cohérente avec le projet.",
    "Reçu détecté et fournisseur identifié."
  ]
}

Les valeurs ci-dessus constituent un exemple de réponse, pas un résultat garanti.

## 8.6 Architecture du service

Créer un service modulaire :

lia_service.py

Il doit orchestrer :

- fraud_detection_service.py
- ocr_service.py
- vision_service.py
- scoring_service.py

Pendant le hackathon, privilégier des règles codées et des services réellement disponibles.

Le modèle Qwen2.5-VL-7B-Instruct pré-entraîné est prévu dans le cahier des charges, mais son utilisation dépend de la disponibilité d'une infrastructure compatible. Prévoir un fournisseur externe ou un mode de démonstration contrôlé si le matériel ne permet pas son exécution.

Ne jamais inventer un résultat d'IA en le présentant comme une véritable analyse.

---

# 9. INTÉGRATION SOLANA

## 9.1 Objectif

Le backend communique avec le programme Anchor déployé sur Solana Devnet.

Le programme, et non le backend seul, doit être l'autorité finale pour autoriser ou refuser un transfert de fonds.

Le backend doit utiliser le RPC Solana et les comptes PDA nécessaires.

## 9.2 Les sept instructions

### 1. create_project

Crée le compte Project et le coffre Vault.

Signataire : financeur.

### 2. deposit

Dépose les USDC dans le coffre.

Signataire : financeur.

### 3. submit_proof

Enregistre le hash de la preuve.

Signataire : bénéficiaire.

### 4. attest_score

Enregistre le score et le hash de l'attestation.

Signataire : clé Lia.

### 5. approve

Enregistre l'approbation du financeur.

Signataire : financeur.

### 6. release_tranche

Transfère les USDC du coffre vers le compte associé au fournisseur autorisé.

La libération exige :
- Une preuve enregistrée.
- Un score conforme.
- L'attestation Lia.
- L'approbation du financeur.
- Un fournisseur autorisé.
- L'absence de paiement précédent pour la même tranche.

### 7. cancel_refund

Annule le projet et rembourse le solde restant au financeur, selon les règles du programme.

## 9.3 Responsabilités du backend

Le backend doit :

- Construire les transactions.
- Vérifier les comptes et les adresses.
- Utiliser le RPC configuré.
- Signer les attestations Lia avec l'autorité prévue.
- Préparer les transactions destinées à être signées par le financeur.
- Suivre les signatures.
- Vérifier la confirmation.
- Mettre à jour les enregistrements Supabase.
- Conserver les signatures de transaction.

## 9.4 Signature du financeur

Ne jamais conserver la clé privée du financeur dans le backend.

Le backend prépare la transaction et transmet au frontend les données nécessaires à sa signature avec le portefeuille du financeur.

Le frontend renvoie ensuite la transaction signée ou sa signature selon l'intégration choisie.

Le backend vérifie la transaction sur Solana avant de mettre à jour son statut.

## 9.5 Clé Lia et frais

La clé Lia doit être conservée côté serveur et protégée.

Pour la démonstration Devnet, une paire de clés serveur dédiée peut être utilisée si elle est approuvée par l'équipe.

L'application peut payer les frais de transaction lorsque le programme et le format de transaction le permettent.

Le backend doit vérifier que les transactions utilisent les comptes, montants et destinations attendus.

## 9.6 Synchronisation

Une transaction suit le cycle :

pending → submitted → confirmed

ou :

pending → submitted → failed

Un envoi RPC réussi n'est pas une confirmation définitive.

Prévoir une tâche de vérification des signatures en attente.

Ne jamais déclencher deux paiements pour la même tranche.

---

# 10. SYNTHÈSE VOCALE AVEC ELEVENLABS

## 10.1 Objectif

Permettre au financeur d'écouter un résumé clair d'une transaction.

Exemple :

« Le projet Maraîchage de Kpalimé vient de recevoir une validation. La preuve a obtenu un score Lia de 92 sur 100. Vous avez approuvé la tranche de 150 USDC. Le paiement destiné au fournisseur a été confirmé sur Solana. »

## 10.2 Fonctionnement

1. Une transaction est confirmée sur Solana.
2. Le backend récupère les données fiables de la transaction.
3. Il construit un résumé textuel.
4. Il envoie le texte à ElevenLabs.
5. ElevenLabs retourne un fichier audio.
6. Le backend stocke le fichier dans un bucket privé ou un cache contrôlé.
7. Le frontend récupère l'audio.

## 10.3 Endpoint

POST /api/v1/transactions/{transaction_id}/audio

Réponse :

{
  "success": true,
  "audio_url": "URL_TEMPORAIRE",
  "status": "generated"
}

## 10.4 Contraintes

- Générer l'audio uniquement pour une transaction dont les données sont fiables.
- Vérifier les permissions de l'utilisateur.
- Garder ELEVENLABS_API_KEY côté serveur.
- Ne pas générer un nouvel audio à chaque actualisation.
- Réutiliser l'audio existant lorsqu'il est toujours valide.
- Prévoir un fallback textuel si ElevenLabs est indisponible.
- Limiter la longueur des résumés.
- Ne pas divulguer inutilement les informations personnelles.

---

# 11. HISTORIQUE, NOTIFICATIONS ET AUDIT

Chaque événement important doit être traçable.

Exemples :
- Création d'un projet.
- Ajout d'un fournisseur.
- Dépôt de fonds.
- Soumission d'une preuve.
- Début et fin de l'analyse Lia.
- Rejet d'une preuve.
- Approbation d'une tranche.
- Libération d'une tranche.
- Remboursement.

Les événements doivent être enregistrés dans audit_logs.

Les notifications doivent informer les utilisateurs des changements importants.

Exemples :
- Votre preuve a été reçue.
- Lia a terminé son analyse.
- Une preuve nécessite une vérification supplémentaire.
- Une tranche a été approuvée.
- Le paiement du fournisseur a été confirmé.

Les notifications ne remplacent pas les vérifications blockchain.

---

# 12. SÉCURITÉ ET FIABILITÉ

Les mesures suivantes sont obligatoires pour le MVP :

1. Vérification du JWT sur les routes protégées.
2. Contrôle des permissions par rôle.
3. Validation des données avec Pydantic.
4. Protection des clés privées et API keys.
5. RLS Supabase.
6. Validation des fichiers uploadés.
7. Limitation du nombre de requêtes sensibles.
8. Journalisation des actions importantes.
9. Protection contre les doubles paiements.
10. Vérification réelle des transactions Solana.
11. Protection contre les accès non autorisés aux preuves.
12. Gestion propre des erreurs.

Ne jamais faire confiance à une valeur de score, un montant ou un statut fourni directement par le frontend.

Les opérations financières doivent être vérifiées côté backend et, surtout, par le programme Solana.

Aucune donnée personnelle ne doit être inscrite sur la blockchain.

Les photos, noms, numéros de téléphone, coordonnées GPS et documents restent hors chaîne.

---

# 13. CONTRAT D'INTÉGRATION AVEC LE FRONTEND

Le frontend React doit pouvoir utiliser les API sans connaître les détails internes des services.

## 13.1 Format standard de succès

{
  "success": true,
  "data": {},
  "message": "Opération effectuée."
}

## 13.2 Format standard d'erreur

{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides.",
    "details": {}
  }
}

Utiliser les codes HTTP appropriés :
- 200 : succès.
- 201 : ressource créée.
- 202 : traitement accepté.
- 400 : requête invalide.
- 401 : non authentifié.
- 403 : permission refusée.
- 404 : ressource introuvable.
- 409 : conflit d'état.
- 422 : erreur de validation.
- 429 : limite de requêtes atteinte.
- 500 : erreur serveur.
- 503 : service externe indisponible.

## 13.3 Documentation

FastAPI doit fournir :

/docs
/redoc
/openapi.json

Le fichier OpenAPI doit être exploitable par le développeur frontend.

Maintenir également un document API_CONTRACT.md contenant :
- Les routes.
- Les paramètres.
- Les exemples de requêtes.
- Les réponses.
- Les erreurs.
- Les rôles autorisés.

Toute modification importante du contrat doit être communiquée au développeur frontend.

---

# 14. TESTS OBLIGATOIRES

## Authentification
- Un utilisateur connecté accède à son profil.
- Un token invalide est refusé.
- Un bénéficiaire ne peut pas accéder à une route admin.

## Projets
- Création d'un projet valide.
- Rejet d'un projet incomplet.
- Un utilisateur ne peut pas modifier le projet d'un autre.

## Preuves
- Une image valide est reçue.
- Un fichier non autorisé est refusé.
- Un doublon est détecté.
- Une position hors zone est bloquée.
- Une preuve est stockée de manière privée.

## Lia
- Un score supérieur ou égal à 80 est éligible.
- Un score de 50 à 79 nécessite une revue.
- Un score inférieur à 50 est refusé.
- Une règle bloquante entraîne un refus.

## Solana
- Création d'un projet sur Devnet.
- Dépôt d'USDC de test.
- Attestation Lia.
- Approbation du financeur.
- Paiement au fournisseur.
- Rejet d'un double paiement.
- Vérification d'une transaction échouée.

## ElevenLabs
- Génération d'un résumé audio.
- Refus d'un utilisateur non autorisé.
- Réutilisation d'un audio existant.
- Gestion de l'indisponibilité du service.

---

# 15. ORDRE DE DÉVELOPPEMENT

Le développement doit suivre cet ordre.

## Phase 1 — Initialisation

- Créer le projet FastAPI.
- Installer les dépendances.
- Créer la structure.
- Configurer les variables d'environnement.
- Ajouter le endpoint /health.
- Activer Swagger.
- Préparer Git et GitHub.

Livrable : backend démarrable localement.

## Phase 2 — Supabase

- Créer le projet Supabase.
- Configurer Auth.
- Créer les migrations SQL.
- Créer les tables.
- Configurer RLS.
- Créer le bucket privé des preuves.
- Tester les opérations CRUD.

Livrable : backend connecté à Supabase.

## Phase 3 — Authentification et profils

- Vérifier les JWT.
- Charger le profil.
- Contrôler les rôles.
- Tester les permissions.

Livrable : API sécurisée.

## Phase 4 — Projets, fournisseurs et tranches

- Créer les projets.
- Consulter les projets.
- Gérer les fournisseurs.
- Créer les tranches.
- Ajouter les fournisseurs à la liste blanche.

Livrable : gestion fonctionnelle des projets.

## Phase 5 — Preuves

- Réception des images.
- Calcul des hashes.
- Détection des doublons.
- Vérification GPS.
- Stockage Supabase.
- Enregistrement des preuves.

Livrable : soumission de preuve fonctionnelle.

## Phase 6 — Lia

- Implémenter les règles bloquantes.
- Intégrer le pHash.
- Intégrer l'OCR.
- Ajouter l'analyse contextuelle.
- Calculer le score.
- Retourner un rapport JSON.
- Gérer la revue manuelle.

Livrable : vérification de preuve.

## Phase 7 — Solana

- Configurer le RPC.
- Charger l'IDL du programme Anchor.
- Connecter le backend au programme.
- Implémenter les sept instructions.
- Gérer la signature Lia.
- Préparer les transactions du financeur.
- Vérifier les confirmations.
- Enregistrer les transactions.

Livrable : parcours financier fonctionnel sur Devnet.

## Phase 8 — ElevenLabs

- Configurer l'API.
- Construire les résumés.
- Générer les fichiers audio.
- Stocker et réutiliser les fichiers.

Livrable : résumé vocal fonctionnel.

## Phase 9 — Finalisation

- Tests d'intégration.
- Vérification des permissions.
- Documentation.
- Déploiement.
- Tests avec le frontend.
- Préparation de la démonstration.

---

# 16. CRITÈRES DE VALIDATION DU BACKEND

Le backend est considéré comme prêt lorsque :

- L'API démarre sans erreur.
- Supabase fonctionne.
- Les rôles sont vérifiés.
- Un projet peut être créé.
- Un fournisseur peut être associé à une tranche.
- Une preuve peut être soumise.
- Lia retourne un score et une décision.
- Les règles bloquantes fonctionnent.
- Une attestation peut être enregistrée sur Solana.
- Le financeur peut signer son approbation.
- Le programme libère les fonds vers le fournisseur autorisé.
- Les signatures sont vérifiées et enregistrées.
- L'historique est accessible.
- Le résumé vocal peut être généré.
- Le frontend peut consommer les routes.
- Les secrets ne sont pas exposés.

---

# 17. RÈGLES DE TRAVAIL AVEC CURSOR

Cursor doit respecter les règles suivantes pendant le développement :

1. Lire entièrement ce document avant toute implémentation.
2. Ne pas générer tout le backend en une seule opération.
3. Proposer un plan avant chaque phase.
4. Développer un module à la fois.
5. Ne pas inventer les interfaces du programme Anchor : demander l'IDL et les informations manquantes.
6. Ne pas inventer les clés ou identifiants de services.
7. Ne pas remplacer une vraie intégration par une simulation sans le signaler.
8. Ajouter des tests aux fonctionnalités importantes.
9. Respecter les conventions de réponse API.
10. Mettre à jour la documentation à chaque modification du contrat API.
11. Ne pas modifier arbitrairement les règles métier.
12. Signaler toute contradiction ou information manquante.
13. Ne jamais supprimer du code existant sans justification.
14. Vérifier que le code fonctionne avant de passer à la phase suivante.

**Règle essentielle :** aucune fonctionnalité ne doit être déclarée terminée simplement parce que le code a été généré. Elle doit être testée et son fonctionnement démontré.

---

# 18. LIVRABLES FINAUX

Le développeur backend doit fournir :

- Code source complet.
- Structure organisée.
- Migrations SQL.
- Fichier `.env.example`.
- Documentation API.
- Tests automatisés.
- Instructions d'installation.
- Instructions de lancement.
- Informations de déploiement.
- Documentation des intégrations Supabase, Solana et ElevenLabs.

Le backend doit pouvoir être cloné depuis GitHub, configuré avec les variables d'environnement, lancé localement et connecté au frontend sans intervention sur son architecture interne.

**FIN DU CAHIER DES CHARGES BACKEND TRUSTFUND**