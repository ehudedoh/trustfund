/** Notifications : présentation (type, heure) et écran à ouvrir selon le rôle. */
import type { NotificationLocale, Role } from '../data/types';

export type TypeNotif = 'livraison' | 'paiement' | 'succes' | 'info';

export function typeNotif(n: NotificationLocale): TypeNotif {
  const t = n.titre.toLowerCase();
  if (t.includes('livr')) return 'livraison';
  if (/débloqu|paiement|fonds|décaissement|dépôt|recharge|retrait/.test(t)) return 'paiement';
  if (/approuv|validé|confirmé/.test(t)) return 'succes';
  return 'info';
}

/** « Maintenant », « 14:40 », « Hier » ou « 24 nov. » (heure de Lomé). */
export function quand(iso: string, maintenant = new Date()): string {
  const d = new Date(iso);
  const ecart = maintenant.getTime() - d.getTime();
  if (ecart < 60 * 60 * 1000) return 'Maintenant';
  const jour = (x: Date) => x.toLocaleDateString('fr-FR', { timeZone: 'Africa/Lome' });
  if (jour(d) === jour(maintenant)) return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' });
  const hier = new Date(maintenant.getTime() - 86400000);
  if (jour(d) === jour(hier)) return 'Hier';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Africa/Lome' });
}

/** Écran ouvert quand on touche la notification. */
export function cibleNotif(role: Role, n: NotificationLocale): string {
  const t = n.titre;
  if (role === 'beneficiaire') {
    if (t === 'Complément demandé') return '/beneficiaire/b-25';
    if (t === 'Dossier approuvé') return '/beneficiaire/b-26';
    if (t === 'Résumé confirmé' || t === 'Désaccord signalé') return '/beneficiaire/b-30';
    if (t === 'Litige ouvert' || t === 'Litige tranché') return '/beneficiaire/b-24';
    if (/débloqu/i.test(t)) return '/beneficiaire/b-24';
    return '/beneficiaire/b-23';
  }
  if (role === 'fournisseur') {
    if (t === 'Nouvelle commande') return '/fournisseur/f-25';
    if (t === 'Paiement reçu') return '/fournisseur/f-32';
    if (t === 'Retrait effectué') return '/fournisseur/retirer';
    if (t === 'Livraison constatée') return '/fournisseur/f-30';
    if (t === 'Dossier gelé' || t === 'Litige ouvert' || t === 'Litige tranché') return '/fournisseur/f-36';
    if (t === 'Compte validé') return '/compte/fournisseur/f-17';
    if (t === 'Inscription à corriger') return '/fournisseur/f-22';
    return '/fournisseur/f-24';
  }
  if (t === 'Litige ouvert' || t === 'Litige tranché') return '/financier/fi-28';
  if (t === 'Décaissement confirmé') return '/financier/fi-20';
  if (t === 'Recharge enregistrée') return '/financier/recharger';
  if (t === 'Preuve livrée') return '/financier/recap';
  return '/financier/fi-21';
}

export const quandNotif = (n: NotificationLocale) => quand(n.date);
