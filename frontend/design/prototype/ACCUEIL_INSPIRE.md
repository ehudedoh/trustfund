# Accueil inspiré — concept UI

Maquette : `accueil_inspire.jpg`  
Réfs Michel : `modele_01`, `07`, `08`, `09`, `10`, `12`, `13`, `25`, `28`.

## B-18
- Segmenté **Livraison | Dossiers** (`modele_07`)
- Widgets mini Coffre + Statut (`modele_12`)
- Pastilles Suivi · Constater · Preuves · Nouveau (`modele_01`)
- Widget livraison : carte, ETA, preuves cliquables, **appel + SMS** (`modele_13` + live tracking)
- Aperçu live Lomé (`livraison_nearest_inspire.png`) : Tokoin → Agoè-Nyivé, ETA GMT (`Africa/Lome`), livreur +228, badge Démo tant qu’aucun dossier réel

## B-23 / B-31
- `StepperLivraison` vertical (`modele_10` + tracking details)
- `FeuilleStatut` succès / alerte sur B-31 (`modele_08` / `09`)

## B-41 · Profil
- Réf. : `profil_inspire.png`
- Logo charte `LogoMarque` (symbole violet lisible navigateur)
- Carte identité (avatar, nom, téléphone) → Mes informations
- Bandeau sombre : livraison en cours **ou** coffre sécurisé
- Menus groupés : dossiers, notifs, PIN, biométrie, langue
- **Confidentialité** → `/compte/confidentialite` (paragraphes CDC §9.1)
- **Se déconnecter** : bouton pilule en bas → session fermée → B-16
- Tab Accueil : icône house muted `#7C6F9B` (plus de stroke blanc invisible)

## Livraison & appel
- Réfs : `livraison_tracking_inspire.png`, `livraison_gozem_inspire.png`
- Contact livreur : barre sombre + boutons blancs SMS / appel violet
- Stepper : destination, ETA, étape courante « Maintenant »

## Composants
`Segmented`, `WidgetLivraison`, `StepperLivraison`, `FeuilleStatut`, `BadgeNotif`
