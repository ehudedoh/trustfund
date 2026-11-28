# Charte graphique — TrustFund PWA v2 (mobile)

> Source : Figma `aknR4aqtzydmr2nDoQcutR`. Les couleurs viennent des **variables Figma** (collections « TrustFund / Couleur », modes Clair et Sombre, et « Rôle »). La typographie et les composants ont été relevés le 27/11/2026 sur les écrans iOS · Clair des 3 rôles. Planche visuelle : `charte_planche.png`.
>
> **3 rôles : Bénéficiaire, Fournisseur, Financier.** Même charte, même violet pour les trois.

## 1. Logo

Fichiers : `logo/` et `favicon/`. **Utiliser uniquement ces fichiers. Ne jamais redessiner, retracer ou recomposer le logo.**

| Fichier | Contenu | Usage |
|---|---|---|
| `logo-symbole-violet.svg` / `@2x.png` / `@4x.png` | Symbole seul `#6D28D9`, fond transparent | Fond clair (blanc, `#F4F0FA`, `#F5F3FF`) |
| `logo-symbole-blanc.svg` / `@2x` / `@4x` | Symbole seul `#FFFFFF` | Fond sombre `#0F0A1A` ou fond violet plein |
| `logo-symbole-sombre-violet.svg` / `@2x` / `@4x` | Symbole seul `#A78BFA` (composant « Logo / Icône sombre ») | Fond sombre, version de marque |
| `logo-symbole-noir.svg` / `@2x` / `@4x` | Symbole monochrome `#1C1917` (composant « Logo / Icône mono ») | Impression ou document monochrome |
| `logo-trustfund-clair.svg` / `@2x` / `@4x` | Symbole `#6D28D9` + « TrustFund » Outfit Bold `#111827` | Fond clair |
| `logo-trustfund-sombre.svg` / `@2x` / `@4x` | Symbole `#A78BFA` + « TrustFund » Outfit Bold `#F9FAFB` | Fond sombre |
| `logo-trustfund-sombre-blanc.svg` / `@2x` / `@4x` | Symbole blanc + « TrustFund » `#F9FAFB` | Fond sombre, variante blanche |
| `logo-trustfund-noir.svg` / `@2x` / `@4x` | Symbole + mot `#1C1917` | Monochrome |
| `favicon/favicon.svg`, `favicon-32.png` | Symbole violet 28 px dans 32 px, transparent | `<link rel="icon">` |
| `favicon/icon-192.png` | Symbole violet dans 192 px, transparent | manifest `icons` (purpose `any`) |
| `favicon/pwa-512-maskable.png` / `.svg` | Fond plein `#6D28D9`, symbole blanc de 256 px centré (50 %), dans la zone de sécurité (cercle de 80 %) | manifest `icons` (purpose `maskable`) |
| `branding_presence.svg` / `.jpg` | Planche icône PWA + badge notif + onglet navigateur sombre | Présence marque (réf. marketing / handoff) |

- Le symbole est exporté des vecteurs des composants « Logo / Icône » (page Charte `0:1`, composants `4:27`, `4:35`, `45:100`, `45:107`), **sans le carré de 128 px et sans l'ombre portée** que porte le composant `4:27` dans Figma.
- Le mot « TrustFund » est en **Outfit Bold**, converti en tracés dans les SVG. Proportions : symbole 46 px, espace 27 px, texte 40 px (repris du bloc « Horizontal clair » `4:89` de la page Charte : icône 80 px avec 17 px de marge interne, espace 10 px).
- Dans l'application, l'en-tête utilise le composant `164:9286` : symbole 28 px + « TrustFund » (B-18 : Inter SemiBold 16 `#111827`, espace 8 ; dans les autres en-têtes : Outfit Bold 14/20). Reprendre ce qui est dessiné sur chaque écran.

**Règles (page Charte Figma `0:1`)**
- **Zone de protection** : 1/4 de la largeur du symbole, libre de tout élément, tout autour.
- **Taille minimale** : 24 px à l'écran (16 mm en impression).
- Fonds autorisés : blanc, `#F5F3FF`, `#F4F0FA`, `#0F0A1A`, ou une photo assez contrastée.
- **Interdits** : dégradé, ombre portée, déformation (étirer, incliner, changer les proportions), fond ou tuile carrée derrière le symbole, recoloration hors des 4 versions ci-dessus, logo violet sur un fond trop proche du violet.

## 2. Couleurs (variables Figma)

### Clair

| Rôle | Variable Figma | Hex |
|---|---|---|
| Marque (accent unique, boutons, icônes, onglet actif) | `color/brand`, `color/brand-button`, `role/primary` | `#6D28D9` |
| Violet foncé (montants du coffre, surtitres) | `role/primary-dark` | `#4C1D95` |
| Violet pastel des cartes (carte solde, pastilles d'icône) | `role/soft` | `#EDE7FB` |
| Violet pastel (halo de la coche, fond de l'icône coffre) | `color/brand-soft` | `#EDE9FE` |
| Fond de page des écrans | `role/page-bg` | `#F4F0FA` |
| Fond (variable de mode) | `color/bg` | `#F5F3FF` |
| Surface (cartes, tab bar) | `color/surface` | `#FFFFFF` |
| Champ de saisie | `surface/input` | `#F2F2F2` |
| Texte | `color/text` | `#111827` |
| Texte secondaire | `color/text-muted` | `#4B5563` |
| Bordure | `color/border` | `#E5E7EB` |
| Onglet inactif | `color/tab-inactive` | `#7C6F9B` |
| Sur la marque | `color/on-brand` | `#FFFFFF` |
| Badge positif fond / texte | `color/badge-positive-bg` / `-text` | `#EDE7F6` / `#5B21B6` |
| Rouge (erreurs, montants négatifs) | `color/danger` | `#B91C1C` |
| Orange (en attente, en séquestre) | `color/warning` | `#B45309` |
| Ombre violette (boutons) | `role/shadow-20` | `#6D28D9` à 20 % |

Autres valeurs relevées sur les écrans (pas des variables) : gris `#6B7280`, `#9CA3AF` (placeholder), `#374151` ; contour du bouton secondaire `#DDD6FE` ; badge « En attente » `#FFF1E0` / `#B45309` ; badge « Rejeté » `#FDE8E8` / `#B42318` ; badge « Info » `#EDE7FB` / `#4C1D95`.

### Sombre

| Rôle | Variable Figma | Hex |
|---|---|---|
| Marque (texte, icônes de marque) | `color/brand` (Sombre) | `#A78BFA` |
| Accent des écrans sombres (icônes, éléments actifs) | `role/dark/primary` | `#8B5CF6` |
| Bouton | `color/brand-button` (Sombre) | `#7C3AED` |
| Pastel | `color/brand-soft` / `role/dark/soft` | `#2A1848` |
| Fond de page | `color/bg` / `role/dark/page-bg` | `#0F0A1A` |
| Surface | `color/surface` / `role/dark/surface` | `#1C1529` |
| Bordure | `color/border` / `role/dark/border` | `#3F3358` |
| Texte / secondaire | `color/text` / `color/text-muted` | `#F9FAFB` / `#D1D5DB` |
| Onglet inactif | `color/tab-inactive` | `#A99BC9` |
| Badge positif fond / texte | `color/badge-positive-*` | `#2A1848` / `#C4B5FD` |
| Rouge / orange | `color/danger` / `color/warning` | `#F87171` / `#FBBF24` |

> La collection contient aussi une variable `color/success` (`#15803D` / `#4ADE80`). **Ne pas l'utiliser** : aucun vert dans l'interface. Un statut positif s'affiche toujours avec le badge violet (`#EDE7F6` / `#5B21B6`).

## 3. Typographie

- **Inter** pour toute l'interface (texte, libellés, champs, montants).
- **Outfit Bold** pour le logo et les **titres** (relevé dans Figma : titres d'écran, de cartes et de sections en Outfit).
- **Chiffres tabulaires** pour les montants : `font-variant-numeric: tabular-nums`. C'est la règle écrite sur la page Charte. Le réglage `tnum` n'est pas activé sur les textes Figma, donc on l'applique en CSS. Format `1 250 000 FCFA`.

Échelle réellement utilisée (taille/interligne en px) :

| Usage | Police |
|---|---|
| Accroche onboarding (Financer / Tracer / Livrer) | Outfit Bold 40/46 (et 32/38) |
| « Bonjour, … » de l'accueil | Outfit Bold 36/42 |
| Titre d'écran | Outfit Bold 28/34, 28, 26/36, 26/32 |
| Titre de section / d'état | Outfit Bold 24, 20, 17, 16 |
| Titre de carte / de ligne | Outfit Bold 15/21 |
| Chiffres du PIN / OTP | Outfit SemiBold 22 et 20 |
| Montant principal | Inter ExtraBold 36, 34, 32, 28, 22, interlettrage −2 % |
| Montant de liste | Inter Bold 13 à 17 |
| Libellé de bouton | Inter Medium 16 |
| Valeur de champ | Inter Medium 15 ; label du champ Inter Medium 12 |
| En-tête « TrustFund » (B-18) | Inter SemiBold 16 |
| Texte courant | Inter Regular 15/22, 14/20, 13/18, 14, 13 |
| Petit texte / méta | Inter Regular 12/16, 12, 11 |
| Onglet actif, badge | Inter SemiBold 12 |
| Libellé de raccourci | Inter Medium 11 |
| Surtitre en capitales | Inter SemiBold 11, interlettrage +1 ; Inter Medium 11, +6 % |

## 4. Espacements, rayons, ombres

- **Grille de 8** (8, 16, 24, 32). Variables : `space/8`, `space/16`, `space/24`.
- **Marges d'écran** : 20 px en iOS (393), 16 px en Android (412).
- **Padding des cartes** : 20. Lignes de liste : 16 vertical / 20 horizontal. Espace label → champ : 8.
- **Rayons** : 16 (champs, `radius/16`), 24 (lignes de liste, pilule de navigation, `radius/24`), 28 (grandes cartes : carte solde), 14 (pastilles d'icône de 44 px), 50 / pilule (boutons, onglet actif, badges), cercle (raccourcis de 56 px, bouton +).
- **Ombres** (styles Figma) :
  - Carte : « Ombre / Carte douce », `0 4 16` noir à 5 %.
  - Tab bar : « Ombre / Nav flottante », `0 8 24` `#0F0A1A` à 8 %.
  - Bouton principal : `0 4 10` `#6D28D9` à 20 %.
  - Jamais d'ombre sur le logo.

## 5. Composants

- **Tab bar** (`86:9`, `86:1017`) : conteneur 393×68 (padding 0/16/4/16), pilule blanche 361×64, rayon 24, ombre nav. Onglet actif : pilule `#6D28D9`, H 40, padding 10/16, rayon 50, icône 20 + label Inter SemiBold 12 blancs, espace 6. Inactif : icône seule 20 px `#7C6F9B`, zone 48×40. Bouton central + : rond 56 `#6D28D9`, icône plus 24 blanche. Onglets par rôle : Bénéficiaire Accueil · Dossier · + · Suivi · Profil ; Fournisseur Accueil · Commandes · + · Livraison · Profil ; Financier Accueil · Transactions · + · Rapports · Profil. Référence : `../handoff/tabbar.png`.
- **Boutons** (`86:115` « PWA v2 / Bouton pill ») :
  - Principal : H 52, rayon 50, padding 0/24, `#6D28D9`, Inter Medium 16 blanc, ombre bouton.
  - Secondaire : fond blanc, contour `#DDD6FE` 1,5, texte `#111827`.
  - Bouton dans une carte : H 44.
- **Champs** : label Inter Medium 12 `#4B5563`, espace 8, champ H 52, `#F2F2F2`, sans bordure, rayon 16, padding 20, valeur Inter Medium 15 `#111827`.
- **Badges** (`241:9969` « Badge / Statut ») : H 23, pilule, padding 4/10, Inter SemiBold 12.
  - Approuvé : `#EDE7F6` / `#5B21B6`.
  - En attente : `#FFF1E0` / `#B45309`.
  - Rejeté : `#FDE8E8` / `#B42318`.
  - Info : `#EDE7FB` / `#4C1D95`.
- **Badge notif (cloche accueil)** : pastille blanche 18 px, chiffre Inter SemiBold 10 `#111827`, anneau page-bg ; affiché seulement s’il reste des non lues (composant `BadgeNotif`).
- **Cartes** : blanches, rayon 24 (lignes) ou 28 (carte solde `#EDE7FB`), padding 20, ombre carte.
- **Raccourcis** : rond blanc 56 px, icône 22, libellé Inter Medium 11, espace 8.
- **Icônes** : voir `../icones/ICONES.md` (Feather, au trait, `currentColor`).

## 6. Ton et règles

- Flat premium : aplats uniquement, **aucun dégradé**, aucun halo décoratif, aucune ombre hors des 3 ombres ci-dessus.
- **Tout en violet** : un seul accent `#6D28D9` pour les 3 rôles. **Aucun vert**, même pour un succès.
- Rouge uniquement pour les erreurs et les montants négatifs. Orange uniquement pour « en attente » et « en séquestre ».
- Textes en français, vouvoiement, phrases courtes ; montants en FCFA avec une espace entre les milliers.
