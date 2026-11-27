import type {
  Dossier,
  Role,
  EntreeHistorique,
  EtapeDossier,
  NotificationLocale,
  Tranche,
  TransactionLocale,
} from '../data/types';
import { formatDateFr, formatFcfa, genererRefSolana, nouvelId, raccourcirHash } from './format';
import { lireEtat, mettreAJourEtat } from './stockage';

function pushHist(e: ReturnType<typeof lireEtat>, entry: EntreeHistorique) {
  e.historique = [entry, ...e.historique];
}

function pushNotif(e: ReturnType<typeof lireEtat>, n: NotificationLocale) {
  e.notifications = [n, ...e.notifications];
}

export const dossiersService = {
  lister(): Dossier[] {
    return lireEtat().dossiers;
  },

  parId(id: string): Dossier | undefined {
    return lireEtat().dossiers.find((d) => d.id === id);
  },

  pourBeneficiaire(compteId: string): Dossier[] {
    return lireEtat().dossiers.filter((d) => d.beneficiaireId === compteId);
  },

  pourFournisseur(compteId: string): Dossier[] {
    return lireEtat().dossiers.filter((d) => d.fournisseurId === compteId);
  },

  aExaminer(): Dossier[] {
    return lireEtat().dossiers.filter((d) => d.etape === 'demande' && !d.litige && !d.refus);
  },

  creer(input: {
    beneficiaireId: string;
    objet: string;
    montantDemande: number;
    quartier: string;
    description: string;
    fournisseurId?: string;
    fournisseurExterneTel?: string;
    resume?: Dossier['resume'];
  }): Dossier {
    const annee = new Date().getFullYear();
    const dernier = Math.max(0, ...lireEtat().dossiers.map((d) => Number(d.id.split('-')[2]) || 0));
    const id = `TF-${annee}-${String(dernier + 1).padStart(4, '0')}`;
    const dossier: Dossier = {
      id,
      beneficiaireId: input.beneficiaireId,
      fournisseurId: input.fournisseurId,
      fournisseurExterneTel: input.fournisseurExterneTel,
      objet: input.objet,
      montantDemande: input.montantDemande,
      quartier: input.quartier,
      description: input.description,
      resumeEchange: input.resume ? [input.resume.objet, input.resume.prix].filter(Boolean).join(' · ') : '',
      resume: input.resume,
      etape: 'demande',
      tranches: [],
      creeLe: new Date().toISOString(),
      signalementFournisseurExterne: Boolean(input.fournisseurExterneTel),
    };
    mettreAJourEtat((e) => {
      pushHist(e, {
        id: nouvelId('h'),
        compteId: input.beneficiaireId,
        role: 'beneficiaire',
        titre: 'Demande envoyée',
        sousTitre: `${formatDateFr(dossier.creeLe)}  ·  ${dossier.id}`,
        date: dossier.creeLe,
        dossierId: id,
      });
      // Notifier financiers
      for (const c of e.comptes.filter((x) => x.role === 'financier')) {
        pushNotif(e, {
          id: nouvelId('n'),
          compteId: c.id,
          titre: 'Nouveau dossier',
          message: `${dossier.objet} · ${formatFcfa(dossier.montantDemande)}`,
          date: dossier.creeLe,
          lue: false,
          dossierId: id,
        });
      }
      if (dossier.signalementFournisseurExterne) {
        for (const c of e.comptes.filter((x) => x.role === 'financier')) {
          pushNotif(e, {
            id: nouvelId('n'),
            compteId: c.id,
            titre: 'Fournisseur sans compte',
            message: `Dossier ${id} signalé`,
            date: dossier.creeLe,
            lue: false,
            dossierId: id,
          });
        }
      }
      return { ...e, dossiers: [dossier, ...e.dossiers] };
    });
    return dossier;
  },

  majResume(dossierId: string, resume: string): void {
    mettreAJourEtat((e) => ({
      ...e,
      dossiers: e.dossiers.map((d) =>
        d.id === dossierId && d.etape !== 'cloture' ? { ...d, resumeEchange: resume } : d,
      ),
    }));
  },

  refuser(dossierId: string, motif: string, financierId: string): void {
    mettreAJourEtat((e) => {
      const d = e.dossiers.find((x) => x.id === dossierId);
      if (!d) return e;
      pushNotif(e, {
        id: nouvelId('n'),
        compteId: d.beneficiaireId,
        titre: 'Demande refusée',
        message: motif,
        date: new Date().toISOString(),
        lue: false,
        dossierId,
      });
      pushHist(e, {
        id: nouvelId('h'),
        compteId: financierId,
        role: 'financier',
        titre: 'Demande refusée',
        sousTitre: `${formatDateFr(new Date().toISOString())}  ·  ${dossierId}`,
        date: new Date().toISOString(),
        dossierId,
      });
      // La décision reste conservée dans le dossier (FI-22).
      return {
        ...e,
        dossiers: e.dossiers.map((x) =>
          x.id === dossierId ? { ...x, refus: { motif, date: new Date().toISOString() } } : x,
        ),
      };
    });
  },

  /** Le financier demande un complément : le dossier reste à l'étape Demandé, le bénéficiaire est prévenu. */
  demanderComplement(dossierId: string, message: string, financierId?: string): void {
    const now = new Date().toISOString();
    mettreAJourEtat((e) => {
      const d = e.dossiers.find((x) => x.id === dossierId);
      if (d) {
        pushNotif(e, { id: nouvelId('n'), compteId: d.beneficiaireId, titre: 'Complément demandé', message, date: now, lue: false, dossierId });
        pushHist(e, { id: nouvelId('h'), compteId: d.beneficiaireId, role: 'beneficiaire', titre: 'Complément demandé', sousTitre: `${formatDateFr(now)}  ·  ${dossierId}`, date: now, dossierId });
      }
      return { ...e, dossiers: e.dossiers.map((x) => (x.id === dossierId ? { ...x, complement: { message, date: now, demandePar: financierId } } : x)) };
    });
  },

  validerEtFixerTranches(
    dossierId: string,
    montantValide: number,
    montantsTranches: number[],
    financierId: string,
  ): { ok: true } | { ok: false; erreur: string } {
    const somme = montantsTranches.reduce((a, b) => a + b, 0);
    if (somme !== montantValide) {
      return { ok: false, erreur: 'La somme des tranches doit égaler le montant validé' };
    }
    const tranches: Tranche[] = montantsTranches.map((montant, index) => ({
      id: nouvelId('tr'),
      index: index + 1,
      montant,
      etape: 'valide',
    }));
    mettreAJourEtat((e) => {
      const now = new Date().toISOString();
      pushHist(e, {
        id: nouvelId('h'),
        compteId: financierId,
        role: 'financier',
        titre: `Engagement ${dossierId}`,
        sousTitre: `${formatDateFr(now)}  ·  ${dossierId}`,
        montant: montantValide,
        date: now,
        dossierId,
      });
      const d = e.dossiers.find((x) => x.id === dossierId);
      if (d) {
        pushNotif(e, {
          id: nouvelId('n'),
          compteId: d.beneficiaireId,
          titre: 'Dossier approuvé',
          message: `${dossierId} · ${formatFcfa(montantValide)}`,
          date: now,
          lue: false,
          dossierId,
        });
      }
      return {
        ...e,
        dossiers: e.dossiers.map((x) =>
          x.id === dossierId
            ? { ...x, etape: 'valide' as EtapeDossier, montantValide, tranches }
            : x,
        ),
      };
    });
    return { ok: true };
  },

  definirScore(dossierId: string, trancheIndex: number, score: number, elements?: string): void {
    mettreAJourEtat((e) => ({
      ...e,
      dossiers: e.dossiers.map((d) => {
        if (d.id !== dossierId) return d;
        return {
          ...d,
          tranches: d.tranches.map((t) =>
            t.index === trancheIndex ? { ...t, score, elementsScore: elements } : t,
          ),
        };
      }),
    }));
  },

  definirConversion(
    dossierId: string,
    trancheIndex: number,
    conversion: { source: string; taux: number; date: string },
  ): void {
    mettreAJourEtat((e) => ({
      ...e,
      dossiers: e.dossiers.map((d) => {
        if (d.id !== dossierId) return d;
        return {
          ...d,
          tranches: d.tranches.map((t) =>
            t.index === trancheIndex ? { ...t, conversion } : t,
          ),
        };
      }),
    }));
  },

  /** Bloqué si litige, score < 80, ou conversion manquante. */
  autoriserVersement(
    dossierId: string,
    trancheIndex: number,
    financierId: string,
  ): { ok: true; hash: string } | { ok: false; erreur: string; code?: 'score' | 'conversion' | 'litige' } {
    const d = dossiersService.parId(dossierId);
    if (!d) return { ok: false, erreur: 'Dossier introuvable' };
    if (d.litige && !d.litige.traiteLe) {
      return { ok: false, erreur: 'Dossier gelé par litige', code: 'litige' };
    }
    if (d.etape === 'cloture') return { ok: false, erreur: 'Dossier clôturé' };
    const t = d.tranches.find((x) => x.index === trancheIndex);
    if (!t) return { ok: false, erreur: 'Tranche introuvable' };
    // À définir (cahier §2.2) — seuil strict 80 %
    if (t.score === undefined || t.score < 80) {
      return { ok: false, erreur: 'Score de confiance insuffisant (< 80 %)', code: 'score' };
    }
    if (!t.conversion?.source || !t.conversion.taux || !t.conversion.date) {
      return {
        ok: false,
        erreur: 'Conversion manquante (source, taux, date)',
        code: 'conversion',
      };
    }
    const hash = genererRefSolana();
    const now = new Date().toISOString();
    const tx: TransactionLocale = {
      id: nouvelId('tx'),
      dossierId,
      trancheId: t.id,
      montant: t.montant,
      hash,
      date: now,
      financierId,
      beneficiaireId: d.beneficiaireId,
    };
    mettreAJourEtat((e) => {
      pushHist(e, {
        id: nouvelId('h'),
        compteId: d.beneficiaireId,
        role: 'beneficiaire',
        titre: `Tranche ${trancheIndex} débloquée`,
        sousTitre: `${formatDateFr(now)}  ·  Solana ${raccourcirHash(hash)}`,
        montant: t.montant,
        referenceSolana: hash,
        date: now,
        dossierId,
      });
      pushHist(e, {
        id: nouvelId('h'),
        compteId: financierId,
        role: 'financier',
        titre: `Décaissement ${dossierId}`,
        sousTitre: `${d.objet}  ·  ${raccourcirHash(hash)}`,
        montant: -t.montant,
        referenceSolana: hash,
        date: now,
        dossierId,
      });
      if (d.fournisseurId) {
        pushHist(e, {
          id: nouvelId('h'),
          compteId: d.fournisseurId,
          role: 'fournisseur',
          titre: 'Fonds reçus',
          sousTitre: `${formatDateFr(now)}  ·  ${raccourcirHash(hash)}`,
          montant: t.montant,
          referenceSolana: hash,
          date: now,
          dossierId,
        });
        pushNotif(e, {
          id: nouvelId('n'),
          compteId: d.fournisseurId,
          titre: 'Paiement reçu',
          message: `La tranche ${trancheIndex} du dossier ${dossierId} est versée.`,
          date: now,
          lue: false,
          dossierId,
        });
      }
      pushNotif(e, {
        id: nouvelId('n'),
        compteId: d.beneficiaireId,
        titre: `Tranche ${trancheIndex} débloquée`,
        message: `${formatFcfa(t.montant)} versés au fournisseur. Transaction ${raccourcirHash(hash)}.`,
        date: now,
        lue: false,
        dossierId,
      });
      pushNotif(e, {
        id: nouvelId('n'),
        compteId: financierId,
        titre: 'Décaissement confirmé',
        message: `${formatFcfa(t.montant)} versés. Signature Solana ${raccourcirHash(hash)}.`,
        date: now,
        lue: false,
        dossierId,
      });
      return {
        ...e,
        transactions: [tx, ...e.transactions],
        dossiers: e.dossiers.map((x) => {
          if (x.id !== dossierId) return x;
          const tranches = x.tranches.map((tr) =>
            tr.index === trancheIndex
              ? { ...tr, etape: 'paye' as EtapeDossier, referenceSolana: hash, payeLe: now }
              : tr,
          );
          return { ...x, etape: 'paye' as EtapeDossier, tranches };
        }),
      };
    });
    return { ok: true, hash };
  },

  ouvrirLitige(
    dossierId: string,
    ouvertPar: Role,
    motif: string,
    description: string,
  ): { ok: true } | { ok: false; erreur: string } {
    const d = dossiersService.parId(dossierId);
    if (!d) return { ok: false, erreur: 'Dossier introuvable.' };
    if (d.etape === 'cloture') return { ok: false, erreur: 'Dossier clôturé : lecture seule.' };
    if (d.litige && !d.litige.traiteLe) return { ok: false, erreur: 'Un litige est déjà en cours sur ce dossier.' };
    const now = new Date().toISOString();
    mettreAJourEtat((e) => {
      const message = `${dossierId} · ${motif}`;
      if (d.fournisseurId && ouvertPar !== 'fournisseur')
        pushNotif(e, { id: nouvelId('n'), compteId: d.fournisseurId, titre: 'Dossier gelé', message, date: now, lue: false, dossierId });
      for (const c of e.comptes.filter((x) => x.role === 'financier'))
        pushNotif(e, { id: nouvelId('n'), compteId: c.id, titre: 'Litige ouvert', message, date: now, lue: false, dossierId });
      pushHist(e, { id: nouvelId('h'), compteId: d.beneficiaireId, role: 'beneficiaire', titre: 'Litige ouvert', sousTitre: `${formatDateFr(now)}  ·  ${dossierId}`, date: now, dossierId });
      return {
        ...e,
        dossiers: e.dossiers.map((x) => (x.id === dossierId ? { ...x, litige: { ouvertPar, motif, description, ouvertLe: now } } : x)),
      };
    });
    return { ok: true };
  },

  /** Précision du fournisseur sur un litige en cours (F-35 → F-36). */
  repondreLitige(dossierId: string, element: string, precision: string): void {
    const now = new Date().toISOString();
    mettreAJourEtat((e) => ({
      ...e,
      dossiers: e.dossiers.map((x) =>
        x.id === dossierId && x.litige ? { ...x, litige: { ...x.litige, reponseFournisseur: { element, precision, date: now } } } : x,
      ),
    }));
  },

  /** Photo complémentaire jointe par le bénéficiaire (B-25 / B-36). */
  fournirComplement(dossierId: string, photoId: string): void {
    const now = new Date().toISOString();
    mettreAJourEtat((e) => {
      const d = e.dossiers.find((x) => x.id === dossierId);
      if (!d?.complement) return e;
      for (const c of e.comptes.filter((x) => x.role === 'financier'))
        pushNotif(e, { id: nouvelId('n'), compteId: c.id, titre: 'Complément fourni', message: `${dossierId} · photo complémentaire jointe.`, date: now, lue: false, dossierId });
      return { ...e, dossiers: e.dossiers.map((x) => (x.id === dossierId && x.complement ? { ...x, complement: { ...x.complement, photoId, fourniLe: now } } : x)) };
    });
  },

  traiterLitige(dossierId: string, decision: string): void {
    const now = new Date().toISOString();
    mettreAJourEtat((e) => ({
      ...e,
      dossiers: e.dossiers.map((d) =>
        d.id === dossierId && d.litige
          ? { ...d, litige: { ...d.litige, traiteLe: now, decision } }
          : d,
      ),
    }));
  },

  /** Réception constatée par le bénéficiaire ; clôture si toutes les tranches sont payées. */
  constaterLivraison(dossierId: string): { ok: true; cloture: boolean } | { ok: false; erreur: string } {
    const d = dossiersService.parId(dossierId);
    if (!d) return { ok: false, erreur: 'Dossier introuvable.' };
    if (d.etape === 'cloture') return { ok: false, erreur: 'Dossier clôturé : lecture seule.' };
    if (d.litige && !d.litige.traiteLe) return { ok: false, erreur: 'Dossier gelé par un litige.' };
    const cloture = d.tranches.length > 0 && d.tranches.every((t) => t.etape === 'paye');
    const now = new Date().toISOString();
    const suivante = d.tranches.find((t) => t.etape !== 'paye');
    mettreAJourEtat((e) => {
      if (d.fournisseurId)
        pushNotif(e, { id: nouvelId('n'), compteId: d.fournisseurId, titre: 'Livraison constatée', message: `${dossierId} · réception confirmée par le bénéficiaire.`, date: now, lue: false, dossierId });
      if (suivante)
        for (const c of e.comptes.filter((x) => x.role === 'financier'))
          pushNotif(e, { id: nouvelId('n'), compteId: c.id, titre: 'Preuve livrée', message: `${dossierId} est prêt pour décaissement, ${formatFcfa(suivante.montant)}.`, date: now, lue: false, dossierId });
      pushHist(e, { id: nouvelId('h'), compteId: d.beneficiaireId, role: 'beneficiaire', titre: cloture ? 'Dossier clôturé' : 'Livraison constatée', sousTitre: `${formatDateFr(now)}  ·  ${dossierId}`, date: now, dossierId });
      return {
        ...e,
        dossiers: e.dossiers.map((x) =>
          x.id === dossierId ? { ...x, etape: (cloture ? 'cloture' : 'livre') as EtapeDossier, ...(cloture ? { clotureLe: now } : {}) } : x,
        ),
      };
    });
    return { ok: true, cloture };
  },

  cloturer(dossierId: string): void {
    const now = new Date().toISOString();
    mettreAJourEtat((e) => ({
      ...e,
      dossiers: e.dossiers.map((d) =>
        d.id === dossierId
          ? { ...d, etape: 'cloture' as EtapeDossier, clotureLe: now }
          : d,
      ),
    }));
  },

  kpisFinancier(financierId: string) {
    const e = lireEtat();
    const txs = e.transactions.filter((t) => t.financierId === financierId);
    const decaisse = txs.reduce((a, t) => a + t.montant, 0);
    const engagé = e.dossiers
      .filter((d) => d.montantValide)
      .reduce((a, d) => a + (d.montantValide ?? 0), 0);
    const sequestre = engagé - decaisse;
    return { engage: engagé, decaisse, sequestre: Math.max(0, sequestre) };
  },
};
