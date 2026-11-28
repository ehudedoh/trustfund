/** Appels et SMS tenus dans TrustFund. Rien ne sort vers le téléphone. */
import type { EchangeApp, EtatLocal } from '../data/types';
import { nouvelId } from './format';
import { publierNotification } from './notifsNavigateur';
import { mettreAJourEtat } from './stockage';

export function filAvant(beneficiaireId: string, fournisseurId?: string, tel?: string): string {
  return `avant:${beneficiaireId}:${fournisseurId || tel || 'x'}`;
}

function clos(e: EtatLocal, dossierId?: string): boolean {
  const d = dossierId ? e.dossiers.find((x) => x.id === dossierId) : undefined;
  return d?.etape === 'livre' || d?.etape === 'cloture';
}

function nomDe(e: EtatLocal, id?: string): string {
  const c = e.comptes.find((x) => x.id === id);
  if (!c) return 'TrustFund';
  return c.nomFournisseur || c.structure || `${c.prenom} ${c.nom}`.trim() || 'TrustFund';
}

export const contactService = {
  fil(etat: EtatLocal, cle: string): EchangeApp[] {
    return (etat.echanges ?? []).filter((x) => x.fil === cle).sort((a, b) => a.date.localeCompare(b.date));
  },

  envoyerSms(input: {
    fil: string;
    dossierId?: string;
    deId: string;
    versId?: string;
    texte: string;
  }): { ok: true } | { ok: false; erreur: string } {
    const texte = input.texte.trim();
    if (!texte) return { ok: false, erreur: 'Écrivez un message.' };
    const now = new Date().toISOString();
    let erreur = '';
    mettreAJourEtat((e) => {
      if (clos(e, input.dossierId)) {
        erreur = 'La livraison est terminée : les messages sont clos.';
        return e;
      }
      const message: EchangeApp = {
        id: nouvelId('msg'),
        fil: input.fil,
        dossierId: input.dossierId,
        deId: input.deId,
        versId: input.versId,
        type: 'sms',
        texte,
        date: now,
      };
      if (input.versId) {
        const n = {
          id: nouvelId('n'),
          compteId: input.versId,
          titre: 'Message',
          message: `${nomDe(e, input.deId)} · ${texte}`,
          date: now,
          lue: false,
          dossierId: input.dossierId,
        };
        e.notifications = [n, ...e.notifications];
        publierNotification(n.titre, n.message);
      }
      return { ...e, echanges: [...(e.echanges ?? []), message] };
    });
    return erreur ? { ok: false, erreur } : { ok: true };
  },

  commencerAppel(input: {
    fil: string;
    dossierId?: string;
    deId: string;
    versId?: string;
  }): { ok: true; id: string } | { ok: false; erreur: string } {
    const now = new Date().toISOString();
    const id = nouvelId('apl');
    let erreur = '';
    mettreAJourEtat((e) => {
      if (clos(e, input.dossierId)) {
        erreur = 'La livraison est terminée : les appels sont clos.';
        return e;
      }
      const appel: EchangeApp = {
        id,
        fil: input.fil,
        dossierId: input.dossierId,
        deId: input.deId,
        versId: input.versId,
        type: 'appel',
        texte: 'Appel dans l’application',
        date: now,
      };
      if (input.versId) {
        const n = {
          id: nouvelId('n'),
          compteId: input.versId,
          titre: 'Appel',
          message: `${nomDe(e, input.deId)} vous appelle dans TrustFund.`,
          date: now,
          lue: false,
          dossierId: input.dossierId,
        };
        e.notifications = [n, ...e.notifications];
        publierNotification(n.titre, n.message);
      }
      return { ...e, echanges: [...(e.echanges ?? []), appel] };
    });
    return erreur ? { ok: false, erreur } : { ok: true, id };
  },

  terminerAppel(id: string): void {
    const fin = new Date().toISOString();
    mettreAJourEtat((e) => ({
      ...e,
      echanges: (e.echanges ?? []).map((x) => (x.id === id && x.type === 'appel' && !x.fin ? { ...x, fin } : x)),
    }));
  },
};

/** Quand le dossier est créé, les échanges d’avant y sont rattachés. */
export function rattacherEchanges(e: EtatLocal, beneficiaireId: string, fournisseurId: string | undefined, tel: string | undefined, dossierId: string): EchangeApp[] {
  const cle = filAvant(beneficiaireId, fournisseurId, tel);
  return (e.echanges ?? []).map((x) => (x.fil === cle ? { ...x, fil: dossierId, dossierId } : x));
}

export function dureeAppel(debut: string, fin?: string): string {
  if (!fin) return 'en cours';
  const s = Math.max(0, Math.round((new Date(fin).getTime() - new Date(debut).getTime()) / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function echangeClos(etat: EtatLocal, dossierId?: string): boolean {
  return clos(etat, dossierId);
}
