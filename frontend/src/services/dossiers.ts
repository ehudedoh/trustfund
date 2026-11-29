import type {
  Dossier,
  Role,
  EtapeDossier,
  Tranche,
} from '../data/types';
import { apiRequest } from './api';
import { fusionnerDossier, syncerDepuisApi } from './sync';
import { lireEtat } from './stockage';

type ActionResult<T = Dossier> = { ok: true; data?: T } | { ok: false; erreur: string; code?: string };

async function posterAction(dossierId: string, body: Record<string, unknown>): Promise<ActionResult> {
  const r = await apiRequest<Dossier | { dossier: Dossier }>(`/api/v1/dossiers/${dossierId}/actions`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!r.ok) return { ok: false, erreur: r.error, code: r.code };
  const dossier = (r.data as { dossier?: Dossier }).dossier ?? (r.data as Dossier);
  if (dossier?.id) fusionnerDossier(dossier);
  else await syncerDepuisApi();
  return { ok: true, data: dossier };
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

  async creer(input: {
    beneficiaireId: string;
    objet: string;
    montantDemande: number;
    quartier: string;
    description: string;
    fournisseurId?: string;
    fournisseurExterneTel?: string;
    resume?: Dossier['resume'];
    latitude?: number;
    longitude?: number;
  }): Promise<Dossier> {
    const r = await apiRequest<Dossier>('/api/v1/dossiers', {
      method: 'POST',
      body: JSON.stringify({
        objet: input.objet,
        montant_demande: String(input.montantDemande),
        quartier: input.quartier,
        description: input.description,
        latitude: input.latitude,
        longitude: input.longitude,
        fournisseur_id: input.fournisseurId,
        fournisseur_externe_tel: input.fournisseurExterneTel,
        resume: input.resume,
      }),
    });
    if (!r.ok) throw new Error(r.error);
    fusionnerDossier(r.data);
    return r.data;
  },

  async majResume(dossierId: string, resume: string): Promise<void> {
    await posterAction(dossierId, { action: 'resume', resume });
  },

  async refuser(dossierId: string, motif: string, _financierId: string): Promise<void> {
    const r = await posterAction(dossierId, { action: 'refuse', motif });
    if (!r.ok) throw new Error(r.erreur);
  },

  async demanderComplement(dossierId: string, message: string, _financierId?: string): Promise<void> {
    const r = await posterAction(dossierId, { action: 'complement', message });
    if (!r.ok) throw new Error(r.erreur);
  },

  async validerEtFixerTranches(
    dossierId: string,
    montantValide: number,
    montantsTranches: number[],
    _financierId: string,
  ): Promise<{ ok: true } | { ok: false; erreur: string }> {
    const somme = montantsTranches.reduce((a, b) => a + b, 0);
    if (somme !== montantValide) {
      return { ok: false, erreur: 'La somme des tranches doit égaler le montant validé' };
    }
    return posterAction(dossierId, {
      action: 'approve',
      montant_valide: String(montantValide),
      tranches: montantsTranches.map(String),
    });
  },

  async definirScore(dossierId: string, trancheIndex: number, score: number, elements?: string): Promise<void> {
    await posterAction(dossierId, {
      action: 'score',
      tranche_index: trancheIndex,
      score,
      elements_score: elements,
    });
  },

  async definirConversion(
    dossierId: string,
    trancheIndex: number,
    conversion: { source: string; taux: number; date: string },
  ): Promise<void> {
    await posterAction(dossierId, { action: 'conversion', tranche_index: trancheIndex, conversion });
  },

  async autoriserVersement(
    dossierId: string,
    trancheIndex: number,
    financierId: string,
  ): Promise<{ ok: true; hash: string } | { ok: false; erreur: string; code?: 'score' | 'conversion' | 'litige' }> {
    const d = dossiersService.parId(dossierId);
    if (!d) return { ok: false, erreur: 'Dossier introuvable' };
    if (d.litige && !d.litige.traiteLe) {
      return { ok: false, erreur: 'Dossier gelé par litige', code: 'litige' };
    }
    const t = d.tranches.find((x) => x.index === trancheIndex);
    if (!t) return { ok: false, erreur: 'Tranche introuvable' };
    if (t.score === undefined || t.score < 80) {
      return { ok: false, erreur: 'Score de confiance insuffisant (< 80 %)', code: 'score' };
    }
    if (!t.conversion?.source || !t.conversion.taux || !t.conversion.date) {
      return { ok: false, erreur: 'Conversion manquante (source, taux, date)', code: 'conversion' };
    }
    const compte = lireEtat().comptes.find((c) => c.id === financierId);
    const r = await apiRequest<{
      dossier?: Dossier;
      hash?: string | null;
      message?: string;
      confirmed?: boolean;
    }>(`/api/v1/dossiers/${dossierId}/actions`, {
      method: 'POST',
      body: JSON.stringify({
        action: 'release',
        tranche_index: trancheIndex,
        wallet: compte?.compteSolana || undefined,
      }),
    });
    if (!r.ok) return { ok: false, erreur: r.error };
    if (r.data.dossier) fusionnerDossier(r.data.dossier);
    if (!r.data.hash) {
      return {
        ok: false,
        erreur:
          r.data.message ||
          'Solana non confirmé : le programme n’est pas déployé ou le portefeuille manque. Aucun hash fictif n’est généré.',
      };
    }
    return { ok: true, hash: r.data.hash };
  },

  async ouvrirLitige(
    dossierId: string,
    ouvertPar: Role,
    motif: string,
    description: string,
  ): Promise<{ ok: true } | { ok: false; erreur: string }> {
    return posterAction(dossierId, {
      action: 'litige',
      ouvert_par: ouvertPar,
      motif,
      description,
    });
  },

  async repondreLitige(dossierId: string, element: string, precision: string): Promise<void> {
    await posterAction(dossierId, { action: 'reponse_litige', element, precision });
  },

  async fournirComplement(dossierId: string, photoId: string): Promise<void> {
    await posterAction(dossierId, { action: 'complement_fourni', photo_id: photoId });
  },

  async traiterLitige(dossierId: string, decision: string): Promise<void> {
    await posterAction(dossierId, { action: 'traiter_litige', decision });
  },

  async constaterLivraison(
    dossierId: string,
  ): Promise<{ ok: true; cloture: boolean } | { ok: false; erreur: string }> {
    const r = await posterAction(dossierId, { action: 'livraison' });
    if (!r.ok) return r;
    const d = dossiersService.parId(dossierId);
    return { ok: true, cloture: d?.etape === 'cloture' };
  },

  async cloturer(dossierId: string): Promise<void> {
    await posterAction(dossierId, { action: 'cloture' });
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

export type { Tranche, EtapeDossier };
