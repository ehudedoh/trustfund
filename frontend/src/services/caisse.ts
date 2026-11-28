/**
 * Caisse TrustFund, en FCFA entiers.
 *
 * Le solde d’un compte est la somme de ses crédits moins ses débits.
 * Une recharge crédite le financier depuis l’extérieur.
 * Un versement débite le financier et crédite le fournisseur du dossier.
 * Un retrait débite le fournisseur vers l’extérieur.
 * Le financier n’est jamais le destinataire d’un versement.
 */
import type { EtatLocal, Mouvement } from '../data/types';
import { afficherTel, formatDateFr, formatFcfa, normaliserTel, nouvelId } from './format';
import { publierNotification } from './notifsNavigateur';
import { lireEtat, mettreAJourEtat } from './stockage';

export type MoyenCaisse = NonNullable<Mouvement['moyen']>;

export const MOYENS: { id: MoyenCaisse; libelle: string }[] = [
  { id: 'flooz', libelle: 'Flooz' },
  { id: 'tmoney', libelle: 'T-Money' },
  { id: 'virement', libelle: 'Virement' },
];

export function libelleMoyen(moyen: MoyenCaisse): string {
  return MOYENS.find((m) => m.id === moyen)?.libelle ?? moyen;
}

/** Entier FCFA strictement positif. Les décimales et le texte sont refusés. */
export function montantFcfa(brut: string): number | null {
  const propre = brut.replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.0+)?$/.test(propre)) return null;
  const n = Number(propre);
  if (!Number.isSafeInteger(n) || n <= 0) return null;
  return n;
}

export function soldeDe(mouvements: Mouvement[] | undefined, compteId: string): number {
  let solde = 0;
  for (const m of mouvements ?? []) {
    if (m.creditId === compteId) solde += m.montant;
    if (m.debitId === compteId) solde -= m.montant;
  }
  return solde;
}

/** Tranches encore dues par ce financier. Elles réservent son solde. */
export function engageNonPaye(etat: EtatLocal, financierId: string): number {
  return etat.dossiers
    .filter((d) => d.financierId === financierId)
    .flatMap((d) => d.tranches)
    .filter((t) => t.etape !== 'paye')
    .reduce((a, t) => a + t.montant, 0);
}

/** Solde encore libre pour un nouvel engagement. */
export function librePourEngager(etat: EtatLocal, financierId: string): number {
  return soldeDe(etat.mouvements, financierId) - engageNonPaye(etat, financierId);
}

/**
 * Les versements faits avant la caisse n’ont pas de mouvement.
 * On les reprend : un dépôt couvre le financier, puis le même montant va au fournisseur.
 */
export function regulariserAnciensVersements(): void {
  const reprises = (e: EtatLocal): Mouvement[] => {
    const refs = new Set((e.mouvements ?? []).map((m) => m.reference).filter((r): r is string => Boolean(r)));
    const ajouts: Mouvement[] = [];
    const poser = (financierId: string, fournisseurId: string, montant: number, date: string, dossierId: string, reference: string) => {
      ajouts.push({
        id: nouvelId('mv'),
        date,
        nature: 'recharge',
        montant,
        creditId: financierId,
        moyen: 'virement',
        reference: `ancien-${reference}`,
      });
      ajouts.push({
        id: nouvelId('mv'),
        date,
        nature: 'versement',
        montant,
        debitId: financierId,
        creditId: fournisseurId,
        dossierId,
        reference,
      });
      refs.add(reference);
    };
    for (const tx of e.transactions) {
      if (refs.has(tx.hash)) continue;
      const dossier = e.dossiers.find((d) => d.id === tx.dossierId);
      if (!dossier?.fournisseurId || !tx.financierId) continue;
      poser(tx.financierId, dossier.fournisseurId, tx.montant, tx.date, tx.dossierId, tx.hash);
    }
    const financierSecours = e.comptes.find((c) => c.role === 'financier')?.id;
    for (const dossier of e.dossiers) {
      if (!dossier.fournisseurId) continue;
      const financierId = dossier.financierId ?? financierSecours;
      dossier.tranches.forEach((tranche, index) => {
        if (!tranche.payeLe) return;
        const reference = `tranche-${dossier.id}-${index}`;
        if (refs.has(reference)) return;
        const dejaCompte = e.transactions.some((tx) => tx.dossierId === dossier.id && tx.montant === tranche.montant);
        if (dejaCompte) return;
        if (!financierId) {
          ajouts.push({
            id: nouvelId('mv'),
            date: tranche.payeLe,
            nature: 'versement',
            montant: tranche.montant,
            creditId: dossier.fournisseurId,
            dossierId: dossier.id,
            reference,
          });
          refs.add(reference);
          return;
        }
        poser(financierId, dossier.fournisseurId!, tranche.montant, tranche.payeLe, dossier.id, reference);
      });
    }
    return ajouts;
  };
  if (!reprises(lireEtat()).length) return;
  mettreAJourEtat((e) => {
    const ajouts = reprises(e);
    if (!ajouts.length) return e;
    return { ...e, mouvements: [...ajouts, ...(e.mouvements ?? [])] };
  });
}

export function mouvementVersement(input: {
  montant: number;
  financierId: string;
  fournisseurId: string;
  dossierId: string;
  trancheIndex: number;
  reference: string;
  date: string;
}): Mouvement {
  return {
    id: nouvelId('mv'),
    date: input.date,
    nature: 'versement',
    montant: input.montant,
    debitId: input.financierId,
    creditId: input.fournisseurId,
    dossierId: input.dossierId,
    trancheIndex: input.trancheIndex,
    reference: input.reference,
  };
}

function pousser(
  e: EtatLocal,
  compteId: string,
  role: 'financier' | 'fournisseur',
  titre: string,
  sousTitre: string,
  montant: number,
  date: string,
) {
  e.historique = [
    { id: nouvelId('h'), compteId, role, titre, sousTitre, montant, date },
    ...e.historique,
  ];
  e.notifications = [
    { id: nouvelId('n'), compteId, titre, message: sousTitre, date, lue: false },
    ...e.notifications,
  ];
  publierNotification(titre, sousTitre);
}

export const caisseService = {
  solde(compteId: string): number {
    return soldeDe(lireEtat().mouvements, compteId);
  },

  recharger(
    financierId: string,
    montant: number,
    moyen: MoyenCaisse,
    reference: string,
  ): { ok: true } | { ok: false; erreur: string } {
    const compte = lireEtat().comptes.find((c) => c.id === financierId);
    if (!compte || compte.role !== 'financier') return { ok: false, erreur: 'Seul un financier recharge ce compte.' };
    if (!Number.isSafeInteger(montant) || montant <= 0) return { ok: false, erreur: 'Le montant est un nombre entier de FCFA.' };
    const ref = reference.trim();
    if (ref.length < 4) return { ok: false, erreur: 'Indiquez la référence du dépôt (4 caractères au moins).' };
    if (!MOYENS.some((m) => m.id === moyen)) return { ok: false, erreur: 'Choisissez Flooz, T-Money ou un virement.' };
    const maintenant = new Date().toISOString();
    const mouvement: Mouvement = {
      id: nouvelId('mv'),
      date: maintenant,
      nature: 'recharge',
      montant,
      creditId: financierId,
      moyen,
      reference: ref,
    };
    mettreAJourEtat((e) => {
      pousser(
        e,
        financierId,
        'financier',
        'Recharge enregistrée',
        `${formatDateFr(maintenant)}  ·  ${libelleMoyen(moyen)}  ·  ${ref}  ·  ${formatFcfa(montant)}`,
        montant,
        maintenant,
      );
      return { ...e, mouvements: [mouvement, ...e.mouvements] };
    });
    return { ok: true };
  },

  retirer(
    fournisseurId: string,
    montant: number,
    moyen: MoyenCaisse,
    telephone: string,
  ): { ok: true } | { ok: false; erreur: string } {
    const etat = lireEtat();
    const compte = etat.comptes.find((c) => c.id === fournisseurId);
    if (!compte || compte.role !== 'fournisseur') return { ok: false, erreur: 'Seul un fournisseur retire ce solde.' };
    if (compte.suspendu) return { ok: false, erreur: 'Ce compte est suspendu.' };
    if (!Number.isSafeInteger(montant) || montant <= 0) return { ok: false, erreur: 'Le montant est un nombre entier de FCFA.' };
    const tel = normaliserTel(telephone);
    if (!tel) return { ok: false, erreur: 'Indiquez un numéro togolais à 8 chiffres.' };
    if (moyen === 'virement') return { ok: false, erreur: 'Le retrait part sur Flooz ou T-Money.' };
    const disponible = soldeDe(etat.mouvements, fournisseurId);
    if (montant > disponible) {
      return { ok: false, erreur: `Solde insuffisant : ${formatFcfa(disponible)} peuvent être retirés.` };
    }
    const maintenant = new Date().toISOString();
    const mouvement: Mouvement = {
      id: nouvelId('mv'),
      date: maintenant,
      nature: 'retrait',
      montant,
      debitId: fournisseurId,
      moyen,
      reference: tel,
    };
    let refuse = '';
    mettreAJourEtat((e) => {
      if (soldeDe(e.mouvements, fournisseurId) < montant) {
        refuse = `Solde insuffisant : ${formatFcfa(soldeDe(e.mouvements, fournisseurId))} peuvent être retirés.`;
        return e;
      }
      pousser(
        e,
        fournisseurId,
        'fournisseur',
        'Retrait effectué',
        `${formatDateFr(maintenant)}  ·  ${libelleMoyen(moyen)}  ·  ${afficherTel(tel)}  ·  ${formatFcfa(montant)}`,
        -montant,
        maintenant,
      );
      return { ...e, mouvements: [mouvement, ...e.mouvements] };
    });
    if (refuse) return { ok: false, erreur: refuse };
    return { ok: true };
  },
};
