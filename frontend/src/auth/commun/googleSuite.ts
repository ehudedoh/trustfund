import type { NavigateFunction } from 'react-router-dom';
import type { Role } from '../../data/types';
import { apiRequest, roleDepuisApi } from '../../services/api';
import { comptesService } from '../../services/comptes';
import { cheminAuth, ecranSaisiePin, fluxService } from '../../services/flux';
import type { ProfilGoogle } from '../../services/google';
import { sessionService } from '../../services/session';

export type SuiteGoogle = 'pin' | 'role' | 'formulaire' | 'inscription' | 'memorise';

type ProfilApi = {
  id: string;
  full_name: string;
  phone: string | null;
  email?: string | null;
  google_id?: string | null;
  role: string;
};

/** Compte déjà lié côté API → PIN. Sinon, le profil Google est gardé pour l'inscription. */
export async function suiteConnexionGoogle(
  navigate: NavigateFunction,
  profil: ProfilGoogle,
  mode: 'entree' | 'connexion' | 'inscription' | 'choix',
  role?: Role,
): Promise<SuiteGoogle> {
  const lookup = await apiRequest<ProfilApi>('/api/v1/auth/lookup', {
    method: 'POST',
    body: JSON.stringify({ google_access_token: profil.accessToken }),
  });
  if (lookup.ok) {
    sessionService.appliquerProfilDistant({
      id: lookup.data.id,
      full_name: lookup.data.full_name,
      phone: lookup.data.phone,
      email: lookup.data.email ?? profil.email,
      google_id: lookup.data.google_id ?? profil.sub,
      role: roleDepuisApi(lookup.data.role),
    });
    const compte = comptesService.parId(lookup.data.id);
    if (compte) {
      const ouvert = sessionService.ouvrir(compte);
      if (!ouvert.ok) throw new Error(ouvert.erreur);
      navigate(cheminAuth(compte.role, ecranSaisiePin[compte.role]));
      return 'pin';
    }
  }

  comptesService.memoriserGoogle(profil);
  if (mode === 'entree') {
    navigate('/demarrage/b-06');
    return 'role';
  }
  if (mode === 'choix') {
    return 'memorise';
  }
  if (mode === 'connexion') {
    if (!role) throw new Error('Choisissez un rôle avant de créer le compte.');
    comptesService.demarrerInscription(role);
    fluxService.definir('inscription');
    navigate(cheminAuth(role, 7));
    return 'inscription';
  }
  comptesService.majInscription({
    ...(role ? { role } : {}),
    googleId: profil.sub,
    email: profil.email,
    nomComplet: profil.nomComplet,
  });
  return 'formulaire';
}
