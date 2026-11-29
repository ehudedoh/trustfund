# Charte d’icônes — TrustFund PWA v2 (mobile)

> **Règle : utiliser UNIQUEMENT ces SVG, ne pas remplacer par d’autres icônes.** Pas d’icône redessinée, pas d’autre bibliothèque, pas d’emoji, pas de variante « filled ». Si une icône manque, demander avant d’en ajouter une.

Source : Figma `aknR4aqtzydmr2nDoQcutR`, écrans PWA v2 iOS · Clair des 3 rôles (Bénéficiaire, Fournisseur, Financier ; sections 86:124, 129:3240, 143:1975). Recensement automatique du 27/11/2026 : **28 SVG** (23 icônes de bibliothèque + 5 SVG personnalisés). Planche : `planche_icones.png`.

## Bibliothèque identifiée

Les 23 icônes de trait proviennent d’une bibliothèque Figma distante qui reprend **Feather Icons** (tracés identiques, par exemple `home` = `M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5…`, `navigation` = `3 11 22 2 13 21 11 13`). Les mêmes noms existent dans **Lucide** (fork de Feather). Si besoin d’un paquet : `lucide-react` (noms indiqués) ou `react-feather` donnent le même dessin. **Mais il faut utiliser en priorité les SVG de ce dossier**, qui ont l’épaisseur exacte de la maquette.

- Style : contour seul, `stroke-linecap=round`, `stroke-linejoin=round`, épaisseur = 1/12 de la taille (1,667 px à 20 px, 1,833 px à 22 px, 2 px à 24 px), soit Feather `stroke-width="2"` sur une grille de 24.
- Les SVG monochromes utilisent `stroke="currentColor"` : la couleur se règle avec `color:` en CSS (`text-[#6D28D9]` etc.).
- Les noms de calques Figma diffèrent parfois du dessin réel : « wallet » = credit-card, « storefront » = shopping-bag, « sparkle » = star, « shield-check » = shield sans coche, « pin »/« path » = map-pin, « device » = package, « house » = home. **Les noms de fichiers ci-dessous suivent le dessin réel.**

## Couleurs

- Clair : icônes de contenu `#6D28D9` (color/brand), onglet inactif `#7C6F9B` (color/tab-inactive), onglet actif `#FFFFFF` sur pilule `#6D28D9`, en-tête retour et clavier `#111827` (color/text).
- Sombre : icônes de contenu `#8B5CF6` (role/dark/primary, relevé sur les écrans iOS Sombre), retour et clavier `#F9FAFB`, onglet inactif `#A99BC9` (color/tab-inactive Sombre).
- `*` = valeur de la variable Figma du mode Sombre, non relevée icône par icône sur les écrans sombres.

## Tableau

| Fichier | Aperçu | Rôle(s) et écrans | Emplacement | Taille (px) | Couleur Clair | Couleur Sombre | État | Équivalent bibliothèque |
|---|---|---|---|---|---|---|---|---|
| `icon-home.svg` | `svg/icon-home.svg` | B-18→B-41 ; F-20→F-38 ; FI-18→FI-19, FI-19b, FI-20, FI-25 | Tab bar « Accueil » (3 rôles) | 20 | Actif : #FFFFFF sur pilule #6D28D9 · Inactif : #7C6F9B | Actif : #FFFFFF sur pilule #7C3AED* · Inactif : #A99BC9* | actif + inactif | Feather `home` · Lucide `House` |
| `icon-folder.svg` | `svg/icon-folder.svg` | B-18→B-41 ; F-21, F-25→F-27, F-31, F-34→F-37 ; FI-21→FI-23, FI-28→FI-30 | Tab bar « Dossier » (B) ; raccourci « Dossier » (B-18) ; pastilles de listes | 20 (tab) / 22 | Tab inactif #7C6F9B, actif #FFFFFF ; contenu #6D28D9 | Contenu #8B5CF6 ; tab #A99BC9* | actif + inactif | Feather `folder` · Lucide `Folder` |
| `icon-plus.svg` | `svg/icon-plus.svg` | B-18→B-41 ; F-20→F-38 ; FI-18→FI-19, FI-19b, FI-20, FI-25 | Bouton central + de la tab bar (« Demander » B, « Nouveau » F/FI) | 24 | #FFFFFF sur rond #6D28D9 56 px | #FFFFFF sur rond #7C3AED* | — | Feather `plus` · Lucide `Plus` |
| `icon-navigation.svg` | `svg/icon-navigation.svg` | B-18→B-41 | Tab bar « Suivi » (B) | 20 | Inactif #7C6F9B · actif #FFFFFF | #A99BC9* / #FFFFFF | actif + inactif | Feather `navigation` · Lucide `Navigation` |
| `icon-user.svg` | `svg/icon-user.svg` | B-18→B-41 ; F-20→F-38 ; FI-18→FI-19, FI-19b, FI-20, FI-25 | Tab bar « Profil » (3 rôles) ; lignes contact/téléphone | 20 (tab) / 22 | Tab #7C6F9B / #FFFFFF ; contenu #6D28D9 | Contenu #8B5CF6 ; tab #A99BC9* | actif + inactif | Feather `user` · Lucide `User` |
| `icon-clipboard.svg` | `svg/icon-clipboard.svg` | F-20→F-38 ; FI-18→FI-19, FI-19b, FI-20, FI-25 | Tab bar « Commandes » (F), « Transactions » (FI) ; raccourci « Commandes » (F-20) | 20 (tab) / 22 | Tab #7C6F9B / #FFFFFF ; contenu #6D28D9 | Contenu #8B5CF6 ; tab #A99BC9* | actif + inactif | Feather `clipboard` · Lucide `Clipboard` |
| `icon-truck.svg` | `svg/icon-truck.svg` | F-20→F-38 | Tab bar « Livraison » (F) ; raccourci « Livraison » (F-20) | 20 (tab) / 22 | Tab #7C6F9B / #FFFFFF ; contenu #6D28D9 | Contenu #8B5CF6 ; tab #A99BC9* | actif + inactif | Feather `truck` · Lucide `Truck` |
| `icon-credit-card.svg` | `svg/icon-credit-card.svg` | B-28 ; F-20→F-21, F-23, F-30→F-31, F-38 ; FI-18→FI-19, FI-19b, FI-20, FI-23→FI-25, FI-27 | Tab bar « Rapports » (FI) ; raccourci « Paiements » (F-20) ; lignes paiement/compte Solana (nommé « wallet » dans Figma) | 20 (tab) / 22 | Tab #7C6F9B ; contenu #6D28D9 | Contenu #8B5CF6 ; tab #A99BC9* | inactif (tab) | Feather `credit-card` · Lucide `CreditCard` |
| `icon-bell.svg` | `svg/icon-bell.svg` | B-18, B-23→B-26, B-32 ; F-20, F-24, F-32→F-33 ; FI-18→FI-19, FI-19b, FI-20, FI-25 | En-tête : cloche Notifications | 20 (18 dans certains en-têtes) | #6D28D9 | #8B5CF6* | — | Feather `bell` · Lucide `Bell` |
| `icon-chevron-left.svg` | `svg/icon-chevron-left.svg` | B-06→B-10, B-12→B-14, B-19→B-22, B-24→B-26 ; F-06→F-10, F-12→F-14 ; FI-06→FI-10, FI-12→FI-14 | En-tête : flèche retour (onboarding, création, nouvelle demande…) | 22 | #111827 | #F9FAFB | — | Feather `chevron-left` · Lucide `ChevronLeft` |
| `icon-arrow-right.svg` | `svg/icon-arrow-right.svg` | B-03→B-05 ; F-03→F-05 ; FI-03→FI-05 | Onboarding : bouton rond « Suivant » (24) et puces « → » du titre animé (14) | 24 / 14 | #FFFFFF sur #6D28D9 | #FFFFFF | — | Feather `arrow-right` · Lucide `ArrowRight` |
| `icon-check.svg` | `svg/icon-check.svg` | B-06→B-07, B-10, B-18, B-20→B-23, B-25→B-26, B-31, B-39 ; F-06→F-07, F-10, F-16, F-25, F-27, F-30, F-32 ; FI-06→FI-07, FI-10, FI-23, FI-27 | Frise d’étapes, carte rôle sélectionnée, pièces jointes validées, ligne « Tranche 1 débloquée », statuts « Fait » | 10 / 16 / 20 / 22 / 40 | #6D28D9 (pastilles), #FFFFFF sur fond violet, #111827, #EDE9FE | #8B5CF6, #FFFFFF, #F9FAFB, #2A1848 | — | Feather `check` · Lucide `Check` |
| `icon-camera.svg` | `svg/icon-camera.svg` | B-18, B-30→B-31, B-36 ; F-26→F-31, F-36 ; FI-21, FI-26, FI-28 | Raccourci « Preuves » (B-18) ; blocs caméra / preuve photo | 22 / 40 | #6D28D9 | #8B5CF6* | — | Feather `camera` · Lucide `Camera` |
| `icon-map-pin.svg` | `svg/icon-map-pin.svg` | B-18, B-34, B-40 ; F-21, F-38 ; FI-29 | Raccourci « Suivi » (B-18) ; zone d’intervention, lieu (nommé « pin » / « path » dans Figma) | 22 | #6D28D9 | #8B5CF6* | — | Feather `map-pin` · Lucide `MapPin` |
| `icon-shopping-bag.svg` | `svg/icon-shopping-bag.svg` | B-18, B-27, B-33, B-35, B-40 ; F-21, F-38 ; FI-29 | Raccourci « Fourniss. » (B-18) ; cartes fournisseur (nommé « storefront » dans Figma) | 22 | #6D28D9 | #8B5CF6* | — | Feather `shopping-bag` · Lucide `ShoppingBag` |
| `icon-package.svg` | `svg/icon-package.svg` | B-18 ; F-20 | Raccourci « Contact » / catalogue (B-18, F-20) (nommé « device » / « package » dans Figma) | 22 | #6D28D9 | #8B5CF6* | — | Feather `package` · Lucide `Package` |
| `icon-shield.svg` | `svg/icon-shield.svg` | B-28, B-31, B-36, B-38→B-39, B-41 ; F-22→F-23, F-26, F-28→F-29, F-34, F-36 ; FI-22, FI-24, FI-26→FI-28, FI-30 | Encadrés confidentialité, litige, lecture seule (nommé « shield-check » dans Figma mais SANS coche) | 22 | #6D28D9 | #8B5CF6* | — | Feather `shield` · Lucide `Shield` |
| `icon-star.svg` | `svg/icon-star.svg` | B-27, B-29, B-37→B-38 ; F-35 ; FI-21→FI-22, FI-26 | Encadrés « Résumé produit par IA », motif, score (nommé « sparkle » dans Figma) | 22 | #6D28D9 | #8B5CF6* | — | Feather `star` · Lucide `Star` |
| `icon-clock.svg` | `svg/icon-clock.svg` | B-29→B-30 ; F-25, F-28→F-29, F-35 ; FI-24 | Encadrés délai / en attente / envoi en cours | 22 | #6D28D9 | #8B5CF6* | — | Feather `clock` · Lucide `Clock` |
| `icon-search.svg` | `svg/icon-search.svg` | B-34 ; F-22, F-37 | Encadrés recherche / annuaire / visibilité | 22 | #6D28D9 | #8B5CF6* | — | Feather `search` · Lucide `Search` |
| `icon-lock.svg` | `svg/icon-lock.svg` | B-12→B-13 ; F-12→F-13 ; FI-12→FI-13 | Écrans de création/confirmation du PIN | 28 | #6D28D9 | #8B5CF6 | — | Feather `lock` · Lucide `Lock` |
| `icon-delete.svg` | `svg/icon-delete.svg` | B-12→B-13, B-17 ; F-12→F-13, F-19 ; FI-12→FI-13, FI-17 | Touche effacer ⌫ du clavier PIN | 22 | #111827 | #F9FAFB | — | Feather `delete` · Lucide `Delete` |
| `icon-file.svg` | `svg/icon-file.svg` | B-25 | Pièce « Carte d’identité » à joindre (B-25) | 20 | #6D28D9 | #8B5CF6 | — | Feather `file` · Lucide `File` |
| `icon-coffre.svg` | `svg/icon-coffre.svg` | B-18, F-20, FI-18 | Cartes solde / ventes / coffre des accueils (B-18, F-20, FI-18) | 44 (composant 64) | Multicolore : #6D28D9 + fond #EDE9FE (couleurs d’origine) | idem (non vérifié en sombre) | — | SVG personnalisé (composant « Icône / Coffre ») |
| `icon-succes-cercle.svg` | `svg/icon-succes-cercle.svg` | B-15, F-15, F-17, FI-15 | Grande coche de succès (Compte prêt ; F-17 Compte validé) | 96 | #6D28D9 + halo #EDE9FE + coche #FFFFFF | — | — | SVG personnalisé (composant « Succès / Coche cercle ») |
| `icon-succes-recu.svg` | `svg/icon-succes-recu.svg` | B-42, F-39 | Coche de succès des reçus PDF | 64 | #6D28D9 + coche #FFFFFF | — | — | SVG personnalisé (frame « ic/succès ») |
| `icon-pdf.svg` | `svg/icon-pdf.svg` | B-42, F-39 | Vignette « Fichier PDF » des reçus | 40 | Couleurs d’origine : fond #FDE8E8, #B42318, blanc | — | — | SVG personnalisé (frame « ic/pdf ») |
| `illustration-qr-appairage.svg` | `svg/illustration-qr-appairage.svg` | B-14, F-14, FI-14 | QR d’appairage du téléphone | 160 | Image raster intégrée au SVG (couleurs d’origine) | — | — | SVG personnalisé (composant « QR / Appairage », contient une image PNG) |

## Non inclus (ce ne sont pas des icônes)

- Logo TrustFund (en-têtes, splash) : voir `../charte/logo/`.
- Badges de statut, pagination de l’onboarding, barre d’état iOS, indicateur d’accueil : composants, pas des icônes.
- « Icône app » de la notification push F-40 : dans Figma, c’est une lettre « T » sur fond violet. Pour la vraie icône de l’app, utiliser `../charte/favicon/`.

## Utilisation (React)

```tsx
import HomeIcon from "@/design-pwa-v2/icones/svg/icon-home.svg?react"; // vite-plugin-svgr
<HomeIcon width={20} height={20} className="text-[#7C6F9B]" />
```

