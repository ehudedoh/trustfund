import type { Compte, Role } from '../data/types';
import { decouperNomComplet, nouvelId, normaliserTel } from './format';
import { publierNotification } from './notifsNavigateur';
import { creerSel, hasherPin } from './pin';
import { lireEtat, mettreAJourEtat } from './stockage';

export const comptesService = {
  lister(): Compte[] {
    return lireEtat().comptes;
  },

  parTelephone(tel: string): Compte | undefined {
    const n = normaliserTel(tel);
    if (!n) return undefined;
    return lireEtat().comptes.find((c) => c.telephone === n);
  },

  parId(id: string): Compte | undefined {
    return lireEtat().comptes.find((c) => c.id === id);
  },

  parGoogle(googleId: string): Compte | undefined {
    return lireEtat().comptes.find((c) => c.googleId === googleId);
  },

  parEmail(email: string): Compte | undefined {
    const n = email.trim().toLowerCase();
    if (!n) return undefined;
    return lireEtat().comptes.find((c) => c.email?.toLowerCase() === n);
  },

  /** Profil Google gardé avant le choix du rôle ou le formulaire. */
  memoriserGoogle(profil: { sub: string; email: string; prenom: string; nom: string }): void {
    mettreAJourEtat((e) => ({
      ...e,
      inscriptionEnCours: {
        prenom: profil.prenom,
        nom: profil.nom,
        email: profil.email,
        googleId: profil.sub,
      },
    }));
  },

  annulerInscription(): void {
    mettreAJourEtat((e) => ({ ...e, inscriptionEnCours: null, pinEnCours: undefined }));
  },

  demarrerInscription(role: Role): void {
    mettreAJourEtat((e) => {
      const g = e.inscriptionEnCours;
      const google = g?.googleId
        ? { prenom: g.prenom, nom: g.nom, email: g.email, googleId: g.googleId }
        : {};
      return {
        ...e,
        inscriptionEnCours: { role, ...google },
        pinEnCours: undefined,
      };
    });
  },

  majInscription(patch: Partial<Compte> & { nomComplet?: string }): void {
    mettreAJourEtat((e) => {
      const courant = e.inscriptionEnCours ?? {};
      const next = { ...courant, ...patch };
      if (patch.nomComplet) {
        const { prenom, nom } = decouperNomComplet(patch.nomComplet);
        next.prenom = prenom;
        next.nom = nom;
      }
      if (patch.telephone) {
        const n = normaliserTel(patch.telephone);
        if (n) next.telephone = n;
      }
      return { ...e, inscriptionEnCours: next };
    });
  },

  inscription(): Partial<Compte> & { role?: Role } | null {
    return lireEtat().inscriptionEnCours;
  },

  async finaliserInscription(pin: string): Promise<Compte> {
    const draft = lireEtat().inscriptionEnCours;
    if (!draft?.role || !draft.telephone || !draft.prenom) {
      throw new Error('Inscription incomplète');
    }
    if (comptesService.parTelephone(draft.telephone)) {
      throw new Error('Ce numéro a déjà un compte');
    }
    if (draft.googleId && comptesService.parGoogle(draft.googleId)) {
      throw new Error('Ce compte Google est déjà utilisé');
    }
    const salt = await creerSel();
    const pinHash = await hasherPin(pin, salt);
    const compte: Compte = {
      id: nouvelId('cpt'),
      role: draft.role,
      prenom: draft.prenom,
      nom: draft.nom ?? '',
      telephone: draft.telephone,
      email: draft.email,
      googleId: draft.googleId,
      telephonesSecondaires: [],
      structure: draft.structure ?? '',
      structuresSecondaires: [],
      ville: draft.ville ?? '',
      pinHash,
      pinSalt: salt,
      creeLe: new Date().toISOString(),
      nomFournisseur: draft.nomFournisseur,
      activite: draft.activite,
      zoneIntervention: draft.zoneIntervention,
      compteSolana: draft.compteSolana,
      statutInscription:
        draft.role === 'fournisseur' ? 'en_attente' : undefined,
    };
    mettreAJourEtat((e) => ({
      ...e,
      comptes: [...e.comptes, compte],
      inscriptionEnCours: null,
      pinEnCours: undefined,
      session: { compteId: compte.id, role: compte.role, pinValide: true },
    }));
    return compte;
  },

  definirPinEnCours(pin: string): void {
    mettreAJourEtat((e) => ({ ...e, pinEnCours: pin }));
  },

  pinEnCours(): string | undefined {
    return lireEtat().pinEnCours;
  },

  async changerPin(compteId: string, nouveauPin: string): Promise<void> {
    const salt = await creerSel();
    const pinHash = await hasherPin(nouveauPin, salt);
    mettreAJourEtat((e) => ({
      ...e,
      comptes: e.comptes.map((c) =>
        c.id === compteId ? { ...c, pinHash, pinSalt: salt } : c,
      ),
    }));
  },

  majCompte(compteId: string, patch: Partial<Compte>): Compte {
    let maj: Compte | undefined;
    mettreAJourEtat((e) => ({
      ...e,
      comptes: e.comptes.map((c) => {
        if (c.id !== compteId) return c;
        maj = { ...c, ...patch, id: c.id, role: c.role };
        // Modifier fiche fournisseur validé → retour en attente (cahier §3)
        if (
          c.role === 'fournisseur' &&
          c.statutInscription === 'valide' &&
          (patch.nomFournisseur !== undefined ||
            patch.activite !== undefined ||
            patch.zoneIntervention !== undefined ||
            patch.compteSolana !== undefined ||
            patch.structure !== undefined)
        ) {
          maj.statutInscription = 'en_attente';
        }
        return maj;
      }),
    }));
    if (!maj) throw new Error('Compte introuvable');
    return maj;
  },

  validerFournisseur(tel: string): void {
    const n = normaliserTel(tel);
    mettreAJourEtat((e) => {
      const cible = e.comptes.find((c) => c.role === 'fournisseur' && c.telephone === n);
      if (cible) {
        const notif = { id: nouvelId('n'), compteId: cible.id, titre: 'Compte validé', message: 'Votre inscription est validée. Vous apparaissez dans l’annuaire.', date: new Date().toISOString(), lue: false };
        e.notifications = [notif, ...e.notifications];
        publierNotification(notif.titre, notif.message);
      }
      return {
        ...e,
        comptes: e.comptes.map((c) =>
          c.role === 'fournisseur' && c.telephone === n
            ? { ...c, statutInscription: 'valide' as const, motifRefus: undefined }
            : c,
        ),
      };
    });
  },

  refuserFournisseur(tel: string, motif: string): void {
    const n = normaliserTel(tel);
    mettreAJourEtat((e) => {
      const cible = e.comptes.find((c) => c.role === 'fournisseur' && c.telephone === n);
      if (cible) {
        const notif = { id: nouvelId('n'), compteId: cible.id, titre: 'Inscription à corriger', message: motif, date: new Date().toISOString(), lue: false };
        e.notifications = [notif, ...e.notifications];
        publierNotification(notif.titre, notif.message);
      }
      return {
        ...e,
        comptes: e.comptes.map((c) =>
          c.role === 'fournisseur' && c.telephone === n
            ? { ...c, statutInscription: 'a_corriger' as const, motifRefus: motif }
            : c,
        ),
      };
    });
  },

  suspendre(compteId: string, motif: string): void {
    const now = new Date().toISOString();
    mettreAJourEtat((e) => ({
      ...e,
      comptes: e.comptes.map((c) => (c.id === compteId ? { ...c, suspendu: { motif, date: now } } : c)),
      session: e.session?.compteId === compteId ? null : e.session,
    }));
  },

  reactiver(compteId: string): void {
    mettreAJourEtat((e) => ({
      ...e,
      comptes: e.comptes.map((c) => (c.id === compteId ? { ...c, suspendu: undefined } : c)),
    }));
  },

  annuaire(filtre?: { motCle?: string; zone?: string }) {
    return lireEtat()
      .comptes.filter(
        (c) => c.role === 'fournisseur' && c.statutInscription === 'valide' && !c.suspendu,
      )
      .filter((c) => {
        if (filtre?.motCle) {
          const q = filtre.motCle.toLowerCase();
          const hay = `${c.nomFournisseur ?? ''} ${c.activite ?? ''} ${c.structure}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (filtre?.zone) {
          const z = filtre.zone.toLowerCase();
          if (!(c.zoneIntervention ?? c.ville).toLowerCase().includes(z)) return false;
        }
        return true;
      });
  },
};
