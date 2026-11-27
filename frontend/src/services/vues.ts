/** Données préparées pour l'affichage des écrans (calculées depuis les données saisies, jamais en dur). */
import type { Compte, Dossier, EntreeHistorique, EtatLocal } from '../data/types';
import { formatDateFr, formatFcfa, raccourcirHash } from './format';

export interface LigneHistorique {
  id: string;
  ref?: string;
  titre: string;
  detail: string;
  montant?: string;
  negatif: boolean;
}

/** Une ligne d'historique au format Figma : « 24 nov. 2026  ·  Solana 5Hk3…tR8w ». */
export function ligneHistorique(h: EntreeHistorique): LigneHistorique {
  return {
    id: h.id,
    ref: h.referenceSolana,
    titre: h.titre,
    detail: h.sousTitre,
    montant: h.montant === undefined ? undefined : formatFcfa(h.montant, true),
    negatif: (h.montant ?? 0) < 0,
  };
}

export function historiqueCompte(etat: EtatLocal, compteId: string, limite = 4): LigneHistorique[] {
  return etat.historique
    .filter((h) => h.compteId === compteId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limite)
    .map(ligneHistorique);
}

export const majuscules = (t: string) => t.toLocaleUpperCase('fr-FR');

/** Accueil bénéficiaire : coffre du dossier en cours. */
export function coffreBeneficiaire(etat: EtatLocal, compte: Compte) {
  const dossiers = etat.dossiers.filter((d) => d.beneficiaireId === compte.id);
  const d = dossiers.find((x) => x.etape !== 'cloture' && !x.refus) ?? dossiers[0];
  if (!d) {
    return { montant: formatFcfa(0), ligne: 'Aucun dossier en cours', largeur: 0, info: 'Créez une demande pour démarrer.' };
  }
  const total = d.montantValide ?? d.montantDemande;
  const paye = d.tranches.filter((t) => t.etape === 'paye').reduce((a, t) => a + t.montant, 0);
  const pct = total ? Math.round((paye / total) * 100) : 0;
  const suivante = d.tranches.find((t) => t.etape !== 'paye');
  let info = 'En attente de validation par le financier.';
  if (d.refus) info = `Demande refusée : ${d.refus.motif}`;
  else if (d.etape === 'cloture') info = 'Dossier clôturé.';
  else if (d.complement && !d.tranches.length) info = `Complément demandé : ${d.complement.message}`;
  else if (suivante) info = `Il reste ${formatFcfa(total - paye)} à débloquer sur la tranche ${suivante.index}.`;
  else if (d.tranches.length) info = 'Toutes les tranches sont débloquées.';
  return { montant: formatFcfa(total), ligne: `${d.id}  ·  ${pct} % débloqués`, largeur: pct, info };
}

export type StatutCommandeAff = 'À préparer' | 'En route' | 'Livrée' | 'Payée';

export function statutCommande(d: Dossier): StatutCommandeAff {
  if (d.etape === 'livre' || d.etape === 'cloture') return 'Livrée';
  if (d.etape === 'paye') return 'Payée';
  return 'À préparer';
}

/** Accueil fournisseur : ventes du mois et commandes récentes. */
export function boutiqueFournisseur(etat: EtatLocal, compte: Compte) {
  const mois = new Date().toISOString().slice(0, 7);
  const ventes = etat.historique
    .filter((h) => h.compteId === compte.id && h.montant && h.montant > 0 && h.date.startsWith(mois))
    .reduce((a, h) => a + (h.montant ?? 0), 0);
  const dossiers = etat.dossiers.filter((d) => d.fournisseurId === compte.id);
  const livrees = dossiers.filter((d) => d.etape === 'livre' || d.etape === 'cloture').length;
  const commandes = dossiers
    .slice()
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe))
    .slice(0, 4)
    .map((d) => {
      const benef = etat.comptes.find((c) => c.id === d.beneficiaireId);
      return {
        id: d.id,
        titre: `${d.id}  ·  ${d.objet}`,
        detail: [benef?.structure, d.quartier].filter(Boolean).join('  ·  '),
        statut: statutCommande(d),
      };
    });
  return {
    ventes: formatFcfa(ventes),
    ligne: `${livrees} commande${livrees > 1 ? 's' : ''} livrée${livrees > 1 ? 's' : ''}  ·  ${compte.zoneIntervention || compte.ville}`,
    largeur: dossiers.length ? Math.round((livrees / dossiers.length) * 100) : 0,
    commandes,
  };
}

const MOIS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];

/** Accueil financier : fonds, engagements, décaissements et évolution sur 6 mois. */
export function fondsFinancier(etat: EtatLocal, compte: Compte) {
  const txs = etat.transactions.filter((t) => t.financierId === compte.id);
  const decaisse = txs.reduce((a, t) => a + t.montant, 0);
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const decaisseJour = txs.filter((t) => t.date.startsWith(aujourdhui)).reduce((a, t) => a + t.montant, 0);
  const valides = etat.dossiers.filter((d) => d.montantValide);
  const engage = valides.reduce((a, d) => a + (d.montantValide ?? 0), 0);
  const actifs = etat.dossiers.filter((d) => d.etape !== 'cloture').length;
  const maintenant = new Date();
  const mois = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth() - 5 + i, 1);
    const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { libelle: MOIS[d.getMonth()], valeur: txs.filter((t) => t.date.startsWith(cle)).reduce((a, t) => a + t.montant, 0) };
  });
  const max = Math.max(...mois.map((m) => m.valeur), 0);
  return {
    sequestre: formatFcfa(Math.max(0, engage - decaisse)),
    ligne: `${actifs} dossier${actifs > 1 ? 's' : ''} actif${actifs > 1 ? 's' : ''}  ·  ${compte.ville}`,
    engage: formatFcfa(engage),
    programmes: `Programmes ${maintenant.getFullYear()}`,
    decaisse: formatFcfa(decaisse),
    jour: `Dont ${formatFcfa(decaisseJour)} aujourd’hui`,
    mois: mois.map((m) => ({ libelle: m.libelle, hauteur: max ? Math.max(4, Math.round((20 * m.valeur) / max)) : 4 })),
  };
}

export const ETAPES: Record<Dossier['etape'], string> = { demande: 'Demandé', valide: 'Validé', paye: 'Payé', livre: 'Livré', cloture: 'Clôturé' };

/** Dossiers que le financier doit examiner (demandés, ni refusés ni en litige). */
export const aExaminer = (etat: EtatLocal) => etat.dossiers.filter((d) => d.etape === 'demande' && !d.refus && !d.litige);

/** Prochaine tranche à verser d'un dossier validé. */
export const trancheAVerser = (d?: Dossier) =>
  d && !d.refus && d.etape !== 'cloture' ? d.tranches.find((t) => t.etape !== 'paye') : undefined;

/** Dossiers validés qui ont encore une tranche à verser. */
export const aVerser = (etat: EtatLocal) => etat.dossiers.filter((d) => d.tranches.length > 0 && trancheAVerser(d));

export function nomFournisseur(etat: EtatLocal, d?: Dossier): string {
  if (!d) return '';
  const f = etat.comptes.find((c) => c.id === d.fournisseurId);
  return f ? f.nomFournisseur || f.structure : d.fournisseurExterneTel ? `Sans compte · ${d.fournisseurExterneTel}` : '';
}

export const structureDe = (etat: EtatLocal, d?: Dossier) => etat.comptes.find((c) => c.id === d?.beneficiaireId)?.structure ?? '';

/** Date longue + heure (GMT = heure de Lomé), ex. « 24 novembre 2026  ·  14:40 GMT ». */
export function dateHeureLongue(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lome' });
  const h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' });
  return `${date}  ·  ${h} GMT`;
}

/** Lignes de FI-19 : sorties (décaissements), entrées (dépôts) et engagements, les plus récentes d'abord. */
export function lignesTransactions(etat: EtatLocal, compteId: string) {
  return etat.historique
    .filter((h) => h.compteId === compteId && h.montant !== undefined)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((h) => {
      const engagement = h.titre.startsWith('Engagement');
      const nature: 'sortie' | 'entree' | 'engagement' = engagement ? 'engagement' : (h.montant ?? 0) < 0 ? 'sortie' : 'entree';
      return {
        id: h.id,
        ref: h.referenceSolana,
        nature,
        titre: h.titre.replace(/^(Décaissement|Engagement) /, '$1  ·  '),
        detail: [formatDateFr(h.date), h.referenceSolana ? raccourcirHash(h.referenceSolana) : h.dossierId].filter(Boolean).join('  ·  '),
        montant: engagement ? formatFcfa(h.montant ?? 0) : formatFcfa(h.montant ?? 0, true),
      };
    });
}

/** Dossier affiché côté bénéficiaire : celui ouvert, sinon le plus récent en cours (non refusé), sinon le plus récent. */
export function dossierBeneficiaire(etat: EtatLocal, compteId: string, courant?: string): Dossier | undefined {
  const mes = etat.dossiers.filter((d) => d.beneficiaireId === compteId).sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  return mes.find((d) => d.id === courant) ?? mes.find((d) => !d.refus && d.etape !== 'cloture') ?? mes[0];
}

/** Dossier affiché côté fournisseur : celui ouvert s’il le concerne, sinon le plus récent à préparer ou payé. */
export function dossierFournisseur(etat: EtatLocal, compteId: string, courant?: string): Dossier | undefined {
  const mes = etat.dossiers.filter((d) => d.fournisseurId === compteId && !d.refus).sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  return mes.find((d) => d.id === courant) ?? mes.find((d) => d.etape === 'valide' || d.etape === 'paye') ?? mes[0];
}

export const nomComplet = (etat: EtatLocal, id?: string) => {
  const c = etat.comptes.find((x) => x.id === id);
  return c ? `${c.prenom} ${c.nom}`.trim() : '';
};

/** Financier du dossier : celui qui a versé, sinon celui qui a validé. */
export function financierDe(etat: EtatLocal, d?: Dossier): string {
  if (!d) return '';
  const tx = etat.transactions.find((t) => t.dossierId === d.id);
  const h = etat.historique.find((x) => x.dossierId === d.id && x.role === 'financier');
  return nomComplet(etat, tx?.financierId ?? h?.compteId);
}

/** Heure de Lomé « 09:12 ». */
export const heureLome = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' });

/** « 24 novembre 2026 · 14:37 » (heure de Lomé). */
export const dateLongueHeure = (iso: string) =>
  `${new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lome' })} · ${heureLome(iso)}`;

/** Montant court « 3,15 M FCFA ». */
export function millionsFcfa(n: number): string {
  if (Math.abs(n) < 1_000_000) return formatFcfa(n);
  return `${(n / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} M FCFA`;
}

export type Periode = 'mois' | 'trimestre' | 'annee';

/** Analytique financier (FI-31) : décaissements de la période, évolution cumulée et barres sur 6 mois. */
export function analytiqueFinancier(etat: EtatLocal, compteId: string, periode: Periode, maintenant = new Date()) {
  const txs = etat.transactions.filter((t) => t.financierId === compteId);
  const debut = (decalage: number) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
    if (periode === 'mois') d.setMonth(d.getMonth() - decalage);
    if (periode === 'trimestre') d.setMonth(Math.floor(d.getMonth() / 3) * 3 - 3 * decalage);
    if (periode === 'annee') d.setFullYear(d.getFullYear() - decalage, 0, 1);
    return d;
  };
  const somme = (a: Date, b: Date) => txs.filter((t) => new Date(t.date) >= a && new Date(t.date) < b).reduce((s, t) => s + t.montant, 0);
  const fin = new Date(maintenant.getTime() + 1);
  const actuel = somme(debut(0), fin);
  const precedent = somme(debut(1), debut(0));
  const variation = precedent ? Math.round(((actuel - precedent) / precedent) * 100) : undefined;
  const nomMois = maintenant.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'Africa/Lome' });
  const libelle = periode === 'mois' ? nomMois : periode === 'trimestre' ? `T${Math.floor(maintenant.getMonth() / 3) + 1} ${maintenant.getFullYear()}` : String(maintenant.getFullYear());
  const mois = Array.from({ length: 6 }, (_, i) => {
    const a = new Date(maintenant.getFullYear(), maintenant.getMonth() - 5 + i, 1);
    const b = new Date(maintenant.getFullYear(), maintenant.getMonth() - 4 + i, 1);
    return { libelle: MOIS[a.getMonth()], valeur: somme(a, b) };
  });
  const max = Math.max(0, ...mois.map((m) => m.valeur));
  let cumul = txs.filter((t) => new Date(t.date) < new Date(maintenant.getFullYear(), maintenant.getMonth() - 5, 1)).reduce((s, t) => s + t.montant, 0);
  const points = mois.map((m) => (cumul += m.valeur));
  const pmax = Math.max(1, ...points);
  const engage = etat.dossiers.filter((d) => d.montantValide).reduce((s, d) => s + (d.montantValide ?? 0), 0);
  return {
    titre: periode === 'mois' ? 'DÉCAISSÉ CE MOIS-CI' : periode === 'trimestre' ? 'DÉCAISSÉ CE TRIMESTRE' : 'DÉCAISSÉ CETTE ANNÉE',
    montant: formatFcfa(actuel),
    variation: variation === undefined ? '' : `${variation > 0 ? '+' : ''}${variation} %`,
    detail: `Décaissements · ${libelle}`,
    portefeuille: millionsFcfa(engage),
    barres: mois.map((m) => ({ libelle: m.libelle, hauteur: max ? Math.max(6, Math.round((105 * m.valeur) / max)) : 6 })),
    /** points de la courbe dans un cadre 300 × 110 */
    courbe: points.map((v, i) => [Math.round(4 + i * 58.4), Math.round(92 - (v / pmax) * 74)] as [number, number]),
  };
}
