/** Résumé de l’échange bénéficiaire ↔ fournisseur : rédigé (B-29), envoyé (B-30), confirmé ou contesté (F-25 / F-35). */
import type { Dossier, EtatLocal, NotificationLocale, ResumeEchange } from '../data/types';
import type { BrouillonDemande } from './demande';
import { formatFcfa, nouvelId } from './format';
import { publierNotification } from './notifsNavigateur';
import { lireEtat, mettreAJourEtat } from './stockage';

export const RESUME_VIDE: ResumeEchange = { objet: '', prix: '', statut: 'redaction' };

/** Un résumé vu depuis l’un ou l’autre côté : brouillon (« b:<bénéficiaire> ») ou dossier envoyé (« d:<dossier> »). */
export interface CibleResume {
  ref: string;
  beneficiaireId: string;
  dossierId?: string;
  fournisseurId?: string;
  fournisseurExterneTel?: string;
  objet: string;
  montant: number;
  quartier: string;
  resume: ResumeEchange;
}

const cleBrouillon = (cid: string) => `demande:${cid}`;

export function lireCible(etat: EtatLocal, ref?: string): CibleResume | undefined {
  if (!ref) return undefined;
  const [type, id] = [ref.slice(0, 1), ref.slice(2)];
  if (type === 'b') {
    const b = etat.brouillons[cleBrouillon(id)] as BrouillonDemande | undefined;
    if (!b) return undefined;
    return { ref, beneficiaireId: id, fournisseurId: b.fournisseurId, fournisseurExterneTel: b.fournisseurExterneTel, objet: b.objet, montant: Number(b.montant) || 0, quartier: b.quartier, resume: b.resume ?? RESUME_VIDE };
  }
  const d = etat.dossiers.find((x) => x.id === id);
  if (!d) return undefined;
  return { ref, beneficiaireId: d.beneficiaireId, dossierId: d.id, fournisseurId: d.fournisseurId, fournisseurExterneTel: d.fournisseurExterneTel, objet: d.objet, montant: d.montantDemande, quartier: d.quartier, resume: d.resume ?? { objet: d.resumeEchange, prix: '', statut: d.resumeEchange ? 'confirme' : 'redaction' } };
}

/** Résumé du bénéficiaire connecté : le brouillon en cours s’il existe, sinon le dossier ouvert. */
export function refBeneficiaire(etat: EtatLocal, cid: string, dossierId?: string): string | undefined {
  if (etat.brouillons[cleBrouillon(cid)]) return `b:${cid}`;
  const d = etat.dossiers.find((x) => x.id === dossierId && x.beneficiaireId === cid);
  return d ? `d:${d.id}` : undefined;
}

/** Résumés envoyés à un fournisseur (brouillons des bénéficiaires et dossiers). */
export function resumesPourFournisseur(etat: EtatLocal, fid: string): CibleResume[] {
  const brouillons = Object.keys(etat.brouillons)
    .filter((k) => k.startsWith('demande:'))
    .map((k) => lireCible(etat, `b:${k.slice(8)}`))
    .filter((c): c is CibleResume => Boolean(c && c.fournisseurId === fid && c.resume.statut !== 'redaction'));
  return brouillons;
}

function ecrireResume(e: EtatLocal, ref: string, resume: ResumeEchange): EtatLocal {
  const id = ref.slice(2);
  if (ref.startsWith('b:')) {
    const k = cleBrouillon(id);
    return { ...e, brouillons: { ...e.brouillons, [k]: { ...(e.brouillons[k] as object), resume } } };
  }
  return {
    ...e,
    dossiers: e.dossiers.map((d: Dossier) =>
      d.id === id ? { ...d, resume, resumeEchange: [resume.objet, resume.prix].filter(Boolean).join(' · ') } : d,
    ),
  };
}

function notifier(e: EtatLocal, n: Omit<NotificationLocale, 'id' | 'date' | 'lue'>) {
  const complete = { ...n, id: nouvelId('n'), date: new Date().toISOString(), lue: false };
  e.notifications = [complete, ...e.notifications];
  publierNotification(complete.titre, complete.message);
}

/** Brouillon à relire, construit avec les éléments déjà saisis. La transcription d’appel reste à définir (cahier §4.3). */
export function proposerResume(c: CibleResume, description = ''): { objet: string; prix: string } {
  const objet = [c.objet, description.trim()].filter(Boolean).join('. ');
  const lieu = c.quartier ? `Livraison : ${c.quartier}` : '';
  const prix = [c.montant ? formatFcfa(c.montant) : '', lieu].filter(Boolean).join(' · ');
  return { objet, prix };
}

export const echangeService = {
  rediger(ref: string, patch: Partial<Pick<ResumeEchange, 'objet' | 'prix'>>): void {
    mettreAJourEtat((e) => {
      const c = lireCible(e, ref);
      if (!c) return e;
      return ecrireResume(e, ref, { ...c.resume, ...patch, statut: 'redaction', desaccord: undefined });
    });
  },

  /** B-29 « Demander confirmation » : le fournisseur (s’il a un compte) reçoit le résumé à confirmer. */
  demanderConfirmation(ref: string): void {
    mettreAJourEtat((e) => {
      const c = lireCible(e, ref);
      if (!c) return e;
      const now = new Date().toISOString();
      const suite = ecrireResume(e, ref, { ...c.resume, statut: 'envoye', date: now, desaccord: undefined });
      if (c.fournisseurId) {
        const montant = c.montant ? `, ${formatFcfa(c.montant)}` : '';
        notifier(suite, { compteId: c.fournisseurId, titre: 'Nouvelle commande', message: `${c.objet || c.resume.objet}${c.quartier ? ` pour ${c.quartier}` : ''}${montant}.`, dossierId: c.dossierId, ref });
      }
      return suite;
    });
  },

  /** F-25 « Confirmer la commande ». */
  confirmer(ref: string, nomFournisseur: string): void {
    mettreAJourEtat((e) => {
      const c = lireCible(e, ref);
      if (!c) return e;
      const suite = ecrireResume(e, ref, { ...c.resume, statut: 'confirme', date: new Date().toISOString(), desaccord: undefined });
      notifier(suite, { compteId: c.beneficiaireId, titre: 'Résumé confirmé', message: `${nomFournisseur} a confirmé le résumé.`, dossierId: c.dossierId });
      return suite;
    });
  },

  /** F-35 « Envoyer ma correction » avant confirmation. */
  signalerDesaccord(ref: string, element: string, precision: string): void {
    mettreAJourEtat((e) => {
      const c = lireCible(e, ref);
      if (!c) return e;
      const now = new Date().toISOString();
      const suite = ecrireResume(e, ref, { ...c.resume, statut: 'desaccord', desaccord: { element, precision, date: now } });
      notifier(suite, { compteId: c.beneficiaireId, titre: 'Désaccord signalé', message: `${element} : ${precision}`, dossierId: c.dossierId });
      return suite;
    });
  },

  lire: (ref?: string) => lireCible(lireEtat(), ref),
};
