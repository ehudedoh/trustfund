import type { NavigateFunction } from 'react-router-dom';
import type { Role } from '../../data/types';
import { comptesService } from '../../services/comptes';
import { cheminAuth, ecranSaisiePin, fluxService } from '../../services/flux';
import type { ProfilGoogle } from '../../services/google';
import { sessionService } from '../../services/session';

export type SuiteGoogle = 'pin' | 'role' | 'formulaire' | 'inscription' | 'memorise';

/** Compte déjà lié → PIN. Sinon, le profil Google est gardé pour la suite de l’inscription. */
export function suiteConnexionGoogle(
  navigate: NavigateFunction,
  profil: ProfilGoogle,
  mode: 'entree' | 'connexion' | 'inscription' | 'choix',
  role?: Role,
): SuiteGoogle {
  const compte = comptesService.parGoogle(profil.sub) ?? comptesService.parEmail(profil.email);
  if (compte) {
    const ouvert = sessionService.ouvrir(compte);
    if (!ouvert.ok) throw new Error(ouvert.erreur);
    navigate(cheminAuth(compte.role, ecranSaisiePin[compte.role]));
    return 'pin';
  }
  if (mode === 'entree') {
    comptesService.memoriserGoogle(profil);
    navigate('/demarrage/b-06');
    return 'role';
  }
  if (mode === 'choix') {
    comptesService.memoriserGoogle(profil);
    return 'memorise';
  }
  if (mode === 'connexion') {
    if (!role) throw new Error('Choisissez un rôle avant de créer le compte.');
    comptesService.memoriserGoogle(profil);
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
