import type { Compte, Role, Session } from '../data/types';
import { apiRequest, roleDepuisApi, setAccessToken } from './api';
import { comptesService } from './comptes';
import { decouperNomComplet, normaliserTel } from './format';
import { jetonGoogle } from './google';
import { lireEtat, mettreAJourEtat } from './stockage';

type ProfilDistant = {
  id: string;
  full_name: string;
  phone?: string | null;
  email?: string | null;
  google_id?: string | null;
  role: string;
};

export const sessionService = {
  actuelle(): Session | null {
    return lireEtat().session;
  },

  compte(): Compte | null {
    const s = lireEtat().session;
    if (!s) return null;
    return comptesService.parId(s.compteId) ?? null;
  },

  appliquerProfilDistant(profil: ProfilDistant): Compte {
    const { prenom, nom } = decouperNomComplet(profil.full_name || '');
    const distant: Compte = {
      id: profil.id,
      role: roleDepuisApi(profil.role) as Role,
      prenom,
      nom,
      telephone: profil.phone || '',
      email: profil.email ?? undefined,
      googleId: profil.google_id ?? undefined,
      telephonesSecondaires: [],
      structure: '',
      structuresSecondaires: [],
      ville: '',
      pinHash: '',
      pinSalt: '',
      creeLe: new Date().toISOString(),
    };
    mettreAJourEtat((e) => ({
      ...e,
      comptes: [...e.comptes.filter((c) => c.id !== distant.id && c.email !== distant.email), distant],
    }));
    return distant;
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
    let compte = comptesService.parTelephone(n);
    if (!compte) {
      const lookup = await apiRequest<ProfilDistant>('/api/v1/auth/lookup', {
        method: 'POST',
        body: JSON.stringify({ phone: n }),
      });
      if (!lookup.ok) {
        return { ok: false, erreur: 'Aucun compte pour ce numéro' };
      }
      compte = sessionService.appliquerProfilDistant(lookup.data);
    }
    const ouvert = sessionService.ouvrir(compte);
    if (!ouvert.ok) return ouvert;
    return { ok: true, role: compte.role };
  },

  async validerPin(pin: string): Promise<boolean> {
    const s = lireEtat().session;
    if (!s) return false;
    const compte = comptesService.parId(s.compteId);
    if (!compte) return false;
    const google = jetonGoogle();
    const body: Record<string, string> = { pin };
    if (google) body.google_access_token = google;
    else if (compte.email) body.email = compte.email;
    else if (compte.telephone) body.phone = compte.telephone;
    const api = await apiRequest<{ access_token: string }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    if (!api.ok) return false;
    setAccessToken(api.data.access_token);
    mettreAJourEtat((e) => ({
      ...e,
      session: e.session ? { ...e.session, pinValide: true } : null,
    }));
    const { syncerDepuisApi } = await import('./sync');
    await syncerDepuisApi();
    return true;
  },

  deconnexion(): void {
    setAccessToken(null);
    mettreAJourEtat((e) => ({ ...e, session: null, pinEnCours: undefined }));
  },

  estAuthentifie(): boolean {
    const s = lireEtat().session;
    return Boolean(s?.pinValide);
  },
};
