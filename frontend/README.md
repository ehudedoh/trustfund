# TrustFund — Frontend (PWA mobile)

Application mobile (PWA) de TrustFund, reconstruite à l'identique de la maquette Figma
« TrustFund · Mikey Design » (sections iOS Clair). Vite + React 19 + TypeScript + Tailwind 3.

Trois rôles uniquement : **Bénéficiaire**, **Fournisseur**, **Financier**.

## Lancer le projet

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # build de production dans dist/
npm run preview    # sert le build
```

- Ouvrir sur un téléphone (ou en mode mobile du navigateur, ~390 px de large).
- `?maquette=1` à la fin de l'URL affiche la barre d'état iOS et l'indicateur d'accueil
  exactement comme dans Figma (pour comparer). `?maquette=0` revient au mode normal.
- La navigation suit les liens du prototype Figma : on clique sur les mêmes zones que dans le prototype.

## Organisation des dossiers

```
frontend/
├── design/                 Design de référence (ne sert pas au build) : charte/, icones/, ecrans/, prototype/, handoff/ (tokens)
├── public/                 Favicons et icônes PWA
├── src/
│   ├── app/                App.tsx (routes + garde de connexion), ecrans.ts (registre), liens du prototype,
│   │                       SessionProvider (état partagé), actions.ts (clics branchés), usePave.ts (pavé PIN)
│   ├── auth/               Démarrage, création de compte, connexion
│   │   ├── commun/         B-01 à B-06 + écrans ajoutés « Mes informations » et « Changer le code PIN »
│   │   ├── beneficiaire/   B-07 à B-17
│   │   ├── fournisseur/    F-07 à F-19
│   │   └── financier/      FI-07 à FI-17
│   ├── roles/              Écrans de l'application, par rôle (B-18…, F-20…, FI-18…)
│   ├── components/         layout/CadreEcran (mise à l'échelle 393 px) ; ui/ Saisie, PointsPin, PhotoProfil
│   ├── assets/figma/       Images exportées de Figma
│   ├── styles/             index.css + tokens.css
│   ├── data/types.ts       Types des données (compte, dossier, tranche, historique…)
│   └── services/           Logique : comptes, session, PIN, SMS simulé, dossiers, historique, photos…
└── package.json, vite.config.ts, tailwind.config.js, tsconfig*.json
```

Chaque écran Figma commence par un commentaire qui indique son nœud Figma d'origine.
**Le visuel ne se modifie pas** : on branche seulement des données et des actions sur le balisage Figma.

## Ce qui est interactif

- **Création de compte** pour les 3 rôles : choix du rôle (B-06) → formulaire (vrais champs, erreurs en rouge)
  → code SMS → création + confirmation du PIN → compte prêt. Le fournisseur passe ensuite par la vérification (F-16).
- **Code SMS de démonstration : toujours `123456`** (inscription, PIN oublié, changement de numéro).
  Aucun SMS n'est envoyé ; le code est aussi rappelé dans la console du navigateur (F12 → Console).
- **Connexion** : numéro → code PIN (4 chiffres, au pavé ou au clavier). PIN faux = message rouge.
  « PIN oublié » → code SMS → nouveau PIN.
- **Accueils** B-18, F-20, FI-18 : prénom, initiales ou photo, montants, progression et historique
  (4 dernières opérations, ou un message « Aucune … pour l'instant »).
- **Mon compte** (B-41, F-38, FI-30) → **Mes informations** (aussi en touchant l'avatar de l'accueil) :
  prénom, nom, téléphone principal + autres numéros, organisation + autres entités, ville, rôle,
  champs fournisseur ; photo de profil (ajouter / changer / retirer), visible sur tous les avatars ;
  **Changer le code PIN** (actuel → nouveau → confirmation). « Se déconnecter » ferme la session.
- **Nouvelle demande** (B-19 → B-22) avec photos prises à l'appareil (horodatées), brouillon conservé.
- **Résumé de l'échange** : le bénéficiaire rédige le résumé (B-29) et demande la confirmation ; le fournisseur
  le reçoit (notification, F-24/F-25), le confirme ou signale un désaccord (F-35) ; le bénéficiaire voit le statut (B-30)
  et le récapitulatif (B-21). La confirmation n'est pas bloquante pour envoyer la demande.
- **Suivi et détail du dossier** (B-23, B-24), complément demandé par le financier (B-25 → photo B-36 → « Joint »).
- **Revue financière** : examen, refus motivé, complément, tranches, score ≥ 80 % obligatoire, versement (FI-19 → FI-29).
- **Livraison** : constat avec photo (B-31 → B-36) ; quand toutes les tranches sont payées, le dossier est clôturé (B-39)
  et passe en **lecture seule** (plus de photo, de litige ni de livraison).
- **Litige** (B-38) : motif et description obligatoires ; le dossier est **gelé** (B-24, B-31, F-36, FI-28), aucun versement.
- **Preuves fournisseur** : photo (F-26) → vérification horodatée (F-27) → envoi (F-29) ; **hors connexion** la photo
  reste dans la file (F-28) et part au retour du réseau.
- **Reçus PDF** générés sur le téléphone : bénéficiaire (B-42, « Voir sur Solana ») et fournisseur (F-32 → F-39),
  téléchargement et partage.
- **Notifications** des 3 rôles (B-32, F-33, FI-25, F-40) créées par les vraies actions, avec ouverture de l'écran concerné.
- **Annuaire** filtré par mot-clé et zone (B-34 → B-33), fournisseur sans compte par numéro (B-28).
- **Inscription fournisseur** à corriger (F-22 → F-21, adresse Solana facultative vérifiée), réception des paiements (F-23).
- **Analytique financier** (FI-31) : Mois / Trimestre / Année, courbe et barres calculées sur les décaissements.

### Écarts voulus par rapport à la maquette (demandés par Michel)

- Champs de formulaire bien visibles : fond blanc, bordure, exemple en gris clair, bordure violette au toucher,
  bordure rouge en cas d'erreur (`src/styles/index.css`, section « Champs de formulaire »).
- Choix du rôle (B-06) : aucune carte n'est violette au départ ; la carte touchée devient violette et le bouton
  « Continuer » ne s'active qu'après un choix.
- Accueils sans historique : état vide illustré (même illustration que FI-19b) avec un bouton
  (« Faire ma première demande », « Compléter ma boutique », « Voir les demandes »).

### Où sont les données

Tout reste dans le navigateur : `localStorage` clé `trustfund.etat.v1` (comptes, PIN haché SHA-256 + sel,
dossiers, historique) et IndexedDB pour les photos. Aucune donnée de démo n'est écrite dans le code :
on crée ses comptes soi-même. Pour repartir de zéro : `window.trustfund.reinitialiser()` dans la console.

### Outil de démo (console, en `npm run dev` seulement)

`window.trustfund` : `validerFournisseur('+228…')`, `refuserFournisseur('+228…', 'motif')`,
`definirScore(dossier, tranche, score)`, `definirConversion(dossier, {source, taux, date})`,
`traiterLitige(dossier, décision)`, `reinitialiser()`.

## Où brancher le backend

Aucun clic n’appelle de serveur. Les écrans (`src/auth/`, `src/roles/`) ne font qu’appeler
les services de `src/services/`. Ces services écrivent dans le navigateur
(`stockage.ts`, clé `localStorage` `trustfund.etat.v1` ; photos dans IndexedDB via `idb.ts`).

Pour associer le backend : **ne pas ajouter de `fetch` dans les écrans**. Remplacer
la fonction citée dans le tableau. Le nom de l’écran est le fichier (`B_18.tsx` = écran B-18).
Tant que la fonction n’est pas remplacée, l’action reste locale et les autres téléphones
ne voient rien.

`courant.ts` (dossier ouvert à l’écran), `vues.ts` et `format.ts` (affichage),
le dessin du PDF dans `recu.ts` restent dans le navigateur : ils lisent des données
qui viendront de l’API.

### Compte, SMS, session

| Clic | Écran | Fonction à remplacer par le backend |
|---|---|---|
| Envoyer le formulaire d’inscription | B-07, F-07, FI-07 | `smsService.envoyer` — vrai SMS, le code ne doit plus être `123456` ni visible dans la console (`sms.ts`) |
| Vérifier le code, renvoyer | B-09, B-10, F-09, F-10, FI-09, FI-10 | `smsService.verifier` — le serveur confirme ou refuse, le front ne connaît plus le code |
| Créer le compte (PIN confirmé) | B-13, F-13, FI-13 | `comptesService.finaliserInscription` — compte, téléphone, PIN. Le hash du PIN (`pin.ts`) doit être vérifié côté serveur |
| Continuer avec Google | B-05, B-06, B-07, B-16, F-07, F-18, FI-07, FI-16 | `google.ts` parle déjà à Google. Ensuite `comptesService.memoriserGoogle`, `parGoogle`, `parEmail` : le serveur doit vérifier le jeton et créer ou retrouver le compte |
| Connexion (numéro) | B-16, F-18, FI-16 | `sessionService.connexion` |
| Valider le PIN | B-17, F-19, FI-17 | `sessionService.validerPin` |
| PIN oublié, changer le numéro | mêmes écrans SMS | `smsService` + `comptesService` (flux `inscription`, `oubli`, `changement` dans `flux.ts`) |
| Se déconnecter | B-41, F-38, FI-30 | `sessionService.deconnexion` — jeton de session à invalider |
| Enregistrer Mes informations, photo | `/compte/informations` | `comptesService.majCompte` + photo (`idb.ts`, aujourd’hui IndexedDB) |
| Changer le code PIN | `/compte/pin` | `comptesService` (PIN actuel puis nouveau), vérifiés par le serveur |

### Bénéficiaire — demande, échange, livraison

| Clic | Écran | Fonction à remplacer par le backend |
|---|---|---|
| Rédiger la demande (brouillon) | B-19 → B-21 | `demandeService.ecrire` — peut rester local jusqu’à l’envoi |
| Envoyer la demande | B-22 | `demandeService.envoyer` → `dossiersService.creer`. Le financier et le fournisseur doivent recevoir le dossier |
| Chercher un fournisseur, filtrer | B-34, B-33, B-35 | `comptesService.annuaire` |
| Fournisseur sans compte (numéro seul) | B-28 | `dossiersService.creer` avec `fournisseurExterneTel` |
| Rédiger le résumé, demander confirmation | B-29, B-30 | `echangeService.rediger`, `echangeService.demanderConfirmation` — notification au fournisseur |
| Joindre une photo (devis, parcelle, complément) | B-20, B-36 | `preuvesService.capturer` — aujourd’hui IndexedDB + faux envoi (`preuves.ts`, `setTimeout`). Vrai téléversement, file d’attente si hors ligne |
| Complément fourni | B-25 | `dossiersService.fournirComplement` |
| Constater la livraison | B-31 | `dossiersService.constaterLivraison` — clôture si toutes les tranches sont payées |
| Ouvrir un litige | B-38 | `dossiersService.ouvrirLitige` — gèle le dossier, plus aucun versement |
| Reçu PDF, « Voir sur Solana » | B-42 | données : `transactionsService` / `dossiersService`. Le PDF reste local (`recu.ts`). Le lien Solana : `solanaLocal.ts` (hash simulé) |

### Fournisseur — commandes, preuves, retraits

| Clic | Écran | Fonction à remplacer par le backend |
|---|---|---|
| Corriger l’inscription, adresse Solana | F-21, F-22 | `comptesService.majCompte` |
| Liste des commandes, confirmer | F-24, F-25 | `dossiersService.pourFournisseur`, `echangeService.confirmer` |
| Signaler un désaccord | F-35 | `echangeService.signalerDesaccord` |
| Photographier, vérifier, envoyer la preuve | F-26, F-27, F-29 | `preuvesService.capturer` puis envoi réel. F-28 : la file hors ligne doit repartir au retour du réseau (`preuvesService`, `navigator.onLine`) |
| Répondre au litige | F-36 | `dossiersService.repondreLitige` |
| Retirer le solde (Flooz, T-Money) | écran Retirer | `caisseService.retirer` — aujourd’hui une ligne dans le livre local, aucun virement |
| Reçu des fonds | F-32, F-39 | même reçu que B-42 ; hash Solana simulé dans `solanaLocal.ts` |

### Financier — revue, caisse, versement

| Clic | Écran | Fonction à remplacer par le backend |
|---|---|---|
| Liste à examiner, détail | FI-19, FI-21, FI-29 | `dossiersService.aExaminer`, `dossiersService.parId` |
| Refuser | FI-22 | `dossiersService.refuser` |
| Demander un complément | depuis l’examen | `dossiersService.demanderComplement` |
| Fixer les tranches | FI-23 | `dossiersService.validerEtFixerTranches` — engage le solde (`caisse.ts`, `librePourEngager`) |
| Score (seuil 80 %) | FI-26 | `dossiersService.definirScore` — aujourd’hui saisi à la main (`window.trustfund.definirScore`) |
| Taux de conversion | outil démo | `dossiersService.definirConversion` |
| Autoriser / confirmer le paiement | FI-24, FI-27 | `dossiersService.autoriserVersement` puis `escrowService.releaseTranche` (`solanaLocal.ts`). Le hash et le séquestre sont faux |
| Recharger le compte (Flooz, T-Money, virement) | écran Recharger | `caisseService.recharger` — la référence est tapée à la main, aucun opérateur n’est appelé |
| Dossier gelé | FI-28 | lecture de `dossier.litige` ; le versement doit être refusé par le serveur, pas seulement par l’écran |
| Analytique | FI-31 | `analytiqueFinancier` dans `vues.ts` calcule sur l’historique local. Les montants doivent venir des vrais décaissements |
| Notifications | B-32, F-33, FI-25, F-40 | `notificationsService` est une liste locale. Pas de Web Push : `notifsNavigateur.ts` ne fait qu’une notification du navigateur sur cet appareil |

### Administration (pas encore un rôle de l’application)

Écran `src/roles/commun/Admin.tsx` et, en `npm run dev` seulement, `window.trustfund` (`demo.ts`).
Ces actions doivent devenir des routes réservées à un administrateur :

| Action | Fonction |
|---|---|
| Valider un fournisseur | `comptesService.validerFournisseur` |
| Refuser un fournisseur | `comptesService.refuserFournisseur` |
| Suspendre / réactiver un compte | `comptesService.suspendre`, `comptesService.reactiver` |
| Trancher un litige | `dossiersService.traiterLitige` |
| Effacer les données | `reinitialiserEtat` + `idbVider` — outil local, pas une route publique |

### Solana (tout est simulé dans `solanaLocal.ts`)

| Besoin | Fonction actuelle |
|---|---|
| Solde du séquestre | `escrowService.getBalance` |
| Débloquer une tranche | `escrowService.releaseTranche` |
| Adresse du portefeuille, signature | `walletService.getAddress`, `walletService.signMessage` |
| Liste et confirmation d’un paiement | `paymentsService.listTransactions`, `paymentsService.confirmPayment` |
| Référence affichée (« Voir sur Solana », « Ouvrir l’explorateur ») | `genererRefSolana` dans `format.ts` — chaîne locale, pas une transaction |

Les contrats d’interface sont déjà dans `src/services/types.ts` (`EscrowService`, `WalletService`, `PaymentsService`).
Le backend (ou le client Solana) doit fournir ces trois services ; `solanaLocal.ts` est le remplacement à retirer.

## Écrans et routes

La route `/` ouvre le splash (B-01) s'il n'y a encore aucun compte ; sinon l'écran de connexion du dernier rôle utilisé (ou directement l'accueil si la session est ouverte).

### Démarrage (commun aux 3 rôles) — 6 écrans

| Code | Écran | Route |
|---|---|---|
| B-01 | Splash · Logo | `/demarrage/b-01` |
| B-02 | Splash · Logo assemblé | `/demarrage/b-02` |
| B-03 | Entrée · Financer | `/demarrage/b-03` |
| B-04 | Entrée · Tracer | `/demarrage/b-04` |
| B-05 | Entrée · Livrer | `/demarrage/b-05` |
| B-06 | Choix du rôle | `/demarrage/b-06` |

### Bénéficiaire — 36 écrans

| Code | Écran | Route |
|---|---|---|
| B-07 | Création du compte | `/compte/beneficiaire/b-07` |
| B-08 | Envoi en cours | `/compte/beneficiaire/b-08` |
| B-09 | Code SMS | `/compte/beneficiaire/b-09` |
| B-10 | Code renvoyé | `/compte/beneficiaire/b-10` |
| B-11 | Vérification réussie | `/compte/beneficiaire/b-11` |
| B-12 | Création du PIN | `/compte/beneficiaire/b-12` |
| B-13 | Confirmation du PIN | `/compte/beneficiaire/b-13` |
| B-14 | Appairage du téléphone | `/compte/beneficiaire/b-14` |
| B-15 | Compte prêt | `/compte/beneficiaire/b-15` |
| B-16 | Connexion | `/compte/beneficiaire/b-16` |
| B-17 | Saisie du PIN | `/compte/beneficiaire/b-17` |
| B-18 | Accueil | `/beneficiaire/b-18` |
| B-19 | Nouvelle demande · Étape 1/4 | `/beneficiaire/b-19` |
| B-20 | Nouvelle demande · Étape 2/4 · Pièces | `/beneficiaire/b-20` |
| B-21 | Nouvelle demande · Étape 3/4 · Récapitulatif | `/beneficiaire/b-21` |
| B-22 | Nouvelle demande · Étape 4/4 · Envoi | `/beneficiaire/b-22` |
| B-23 | Suivi du dossier | `/beneficiaire/b-23` |
| B-24 | Détail du dossier | `/beneficiaire/b-24` |
| B-25 | Complément demandé | `/beneficiaire/b-25` |
| B-26 | Dossier approuvé | `/beneficiaire/b-26` |
| B-27 | Contacter le fournisseur | `/beneficiaire/b-27` |
| B-28 | Fournisseur sans compte | `/beneficiaire/b-28` |
| B-29 | Résumé à relire | `/beneficiaire/b-29` |
| B-30 | Confirmation attendue | `/beneficiaire/b-30` |
| B-31 | Constater la livraison | `/beneficiaire/b-31` |
| B-32 | Notifications | `/beneficiaire/b-32` |
| B-33 | Recherche fournisseurs | `/beneficiaire/b-33` |
| B-34 | Filtrer les fournisseurs | `/beneficiaire/b-34` |
| B-35 | Profil fournisseur | `/beneficiaire/b-35` |
| B-36 | Prendre une preuve | `/beneficiaire/b-36` |
| B-37 | Avant l’échange | `/beneficiaire/b-37` |
| B-38 | Ouvrir un litige | `/beneficiaire/b-38` |
| B-39 | Dossier clôturé | `/beneficiaire/b-39` |
| B-40 | Quel besoin financer ? | `/beneficiaire/b-40` |
| B-41 | Mon compte structure | `/beneficiaire/b-41` |
| B-42 | Reçu de paiement (PDF) | `/beneficiaire/b-42` |

### Fournisseur — 34 écrans

| Code | Écran | Route |
|---|---|---|
| F-07 | Création du compte | `/compte/fournisseur/f-07` |
| F-08 | Envoi en cours | `/compte/fournisseur/f-08` |
| F-09 | Code SMS | `/compte/fournisseur/f-09` |
| F-10 | Code renvoyé | `/compte/fournisseur/f-10` |
| F-11 | Vérification réussie | `/compte/fournisseur/f-11` |
| F-12 | Création du PIN | `/compte/fournisseur/f-12` |
| F-13 | Confirmation du PIN | `/compte/fournisseur/f-13` |
| F-14 | Appairage du téléphone | `/compte/fournisseur/f-14` |
| F-15 | Compte prêt | `/compte/fournisseur/f-15` |
| F-16 | En attente de validation admin | `/compte/fournisseur/f-16` |
| F-17 | Compte validé | `/compte/fournisseur/f-17` |
| F-18 | Connexion | `/compte/fournisseur/f-18` |
| F-19 | Saisie du PIN | `/compte/fournisseur/f-19` |
| F-20 | Accueil | `/fournisseur/f-20` |
| F-21 | Inscription fournisseur | `/fournisseur/f-21` |
| F-22 | Inscription à corriger | `/fournisseur/f-22` |
| F-23 | Recevoir mes paiements | `/fournisseur/f-23` |
| F-24 | Commandes reçues | `/fournisseur/f-24` |
| F-25 | Confirmer la commande | `/fournisseur/f-25` |
| F-26 | Photographier l’étape | `/fournisseur/f-26` |
| F-27 | Vérifier la preuve | `/fournisseur/f-27` |
| F-28 | Preuve hors connexion | `/fournisseur/f-28` |
| F-29 | Envoi des preuves | `/fournisseur/f-29` |
| F-30 | Livraison constatée | `/fournisseur/f-30` |
| F-31 | Mon historique | `/fournisseur/f-31` |
| F-32 | Fonds reçus | `/fournisseur/f-32` |
| F-33 | Notifications | `/fournisseur/f-33` |
| F-34 | Commande externe | `/fournisseur/f-34` |
| F-35 | Signaler un désaccord | `/fournisseur/f-35` |
| F-36 | Dossier gelé | `/fournisseur/f-36` |
| F-37 | Conserver vos ventes | `/fournisseur/f-37` |
| F-38 | Mon compte fournisseur | `/fournisseur/f-38` |
| F-39 | Reçu des fonds reçus (PDF) | `/fournisseur/f-39` |
| F-40 | Notification push · écran verrouillé | `/fournisseur/f-40` |

### Financier — 26 écrans

| Code | Écran | Route |
|---|---|---|
| FI-07 | Création du compte | `/compte/financier/fi-07` |
| FI-08 | Envoi en cours | `/compte/financier/fi-08` |
| FI-09 | Code SMS | `/compte/financier/fi-09` |
| FI-10 | Code renvoyé | `/compte/financier/fi-10` |
| FI-11 | Vérification réussie | `/compte/financier/fi-11` |
| FI-12 | Création du PIN | `/compte/financier/fi-12` |
| FI-13 | Confirmation du PIN | `/compte/financier/fi-13` |
| FI-14 | Appairage du téléphone | `/compte/financier/fi-14` |
| FI-15 | Compte prêt | `/compte/financier/fi-15` |
| FI-16 | Connexion | `/compte/financier/fi-16` |
| FI-17 | Saisie du PIN | `/compte/financier/fi-17` |
| FI-18 | Accueil | `/financier/fi-18` |
| FI-19 | Transactions | `/financier/fi-19` |
| FI-19b | Transactions · vide | `/financier/fi-19b` |
| FI-20 | Détail transaction | `/financier/fi-20` |
| FI-21 | Examiner la demande | `/financier/fi-21` |
| FI-22 | Refuser la demande | `/financier/fi-22` |
| FI-23 | Fixer les tranches | `/financier/fi-23` |
| FI-24 | Autoriser le versement | `/financier/fi-24` |
| FI-25 | Notifications | `/financier/fi-25` |
| FI-26 | Score insuffisant · 72 % | `/financier/fi-26` |
| FI-27 | Confirmer le paiement | `/financier/fi-27` |
| FI-28 | Dossier gelé par litige | `/financier/fi-28` |
| FI-29 | Dossiers à examiner | `/financier/fi-29` |
| FI-30 | Mon compte financier | `/financier/fi-30` |
| FI-31 | Analytique | `/financier/fi-31` |

### Écrans ajoutés (pas de maquette Figma dédiée, construits avec les composants Figma)

| Écran | Route |
|---|---|
| Mes informations | `/beneficiaire/compte/informations`, `/fournisseur/compte/informations`, `/financier/compte/informations` |
| Changer le code PIN | `/beneficiaire/compte/pin`, `/fournisseur/compte/pin`, `/financier/compte/pin` |

## Limites connues

- Mode clair uniquement (le mode sombre de la maquette n'est pas encore fait).
- SMS, caisse, preuves, notifications et Solana restent dans le navigateur. La section
  **Où brancher le backend** indique, clic par clic, la fonction de `src/services/` à remplacer.
- « Voir sur Solana » et « Ouvrir l'explorateur » ouvrent le reçu, pas un explorateur réel.
- Pas de vraies notifications Web Push : F-40 montre les notifications reçues dans l'application.
- Le statut de commande « En route » (F-24) n'a pas d'action qui le déclenche dans le cahier des charges : il n'est pas affiché.
- Pas de version Android séparée : l'écran iOS de 393 px est mis à l'échelle sur tout téléphone.

## Barre d’onglets et bouton « + » (demande de Michel, 27/11)

- Les onglets marchent sur tous les écrans d’un rôle, même quand la maquette n’a pas de lien sur l’écran courant.
- « + » central : Bénéficiaire → nouvelle demande (B-19, lien Figma, brouillon repris s’il existe) ; Fournisseur → commande externe (F-34, lien Figma) ;
  Financier → dossiers à examiner (FI-29). Figma n’a pas de lien sur le « + » du financier : c’est son action principale (examiner une demande).

## Chargement des boutons d’action

- Les boutons qui lancent une action (envoyer, vérifier, valider, payer, se connecter…) affichent un petit indicateur violet/blanc
  à droite et sont inactifs ~0,7 s, sans décalage de mise en page (`components/layout/CadreEcran.tsx`, `styles/index.css`).
- Exceptions : appareil photo, appel, SMS, partage et téléchargement s’ouvrent tout de suite (le navigateur exige un geste immédiat).
- Une nouvelle version de l’application remplace aussitôt l’ancienne en cache (service worker : `skipWaiting`, `clientsClaim`).
