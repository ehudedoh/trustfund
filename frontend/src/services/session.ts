import type { Compte, Role, Session } from '../data/types';
import { comptesService } from './comptes';
import { normaliserTel } from './format';
import { verifierPin } from './pin';
import { lireEtat, mettreAJourEtat } from './stockage';

export const sessionService = {
  actuelle(): Session | null {
    return lireEtat().session;
  },

  compte(): Compte | null {
    const s = lireEtat().session;
    if (!s) return null;
    return comptesService.parId(s.compteId) ?? null;
  },

  ouvrir(compte: Compte): { ok: true } | { ok: false; erreur: string } {
    if (compte.suspendu) return { ok: false, erreur: `Compte suspendu. ${compte.suspendu.motif}` };
    mettreAJourEtat((e) => ({
      ...e,
      session: { compteId: compte.id, role: compte.role, pinValide: false },
    }));
    return { ok: true };
  },

  async connexion(telephone: string): Promise<{ ok: true; role: Role } | { ok: false; erreur: string }> {
    const n = normaliserTel(telephone);
    if (!n) return { ok: false, erreur: 'Numéro invalide (+228 + 8 chiffres)' };
    const compte = comptesService.parTelephone(n);
    if (!compte) return { ok: false, erreur: 'Aucun compte pour ce numéro' };
    const ouvert = this.ouvrir(compte);
    if (!ouvert.ok) return ouvert;
    return { ok: true, role: compte.role };
  },

  async validerPin(pin: string): Promise<boolean> {
    const s = lireEtat().session;
    if (!s) return false;
    const compte = comptesService.parId(s.compteId);
    if (!compte) return false;
    const ok = await verifierPin(pin, compte.pinSalt, compte.pinHash);
    if (!ok) return false;
    mettreAJourEtat((e) => ({
      ...e,
      session: e.session ? { ...e.session, pinValide: true } : null,
    }));
    return true;
  },

  deconnexion(): void {
    mettreAJourEtat((e) => ({ ...e, session: null, pinEnCours: undefined }));
  },

  estAuthentifie(): boolean {
    const s = lireEtat().session;
    return Boolean(s?.pinValide);
  },
};
