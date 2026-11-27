import type { Role } from '../data/types';

/** Parcours en cours (inscription, connexion, PIN oublié, changement de PIN) — mémorisé pour l'onglet. */
export type Flux = 'inscription' | 'oubli' | 'changement';
const CLE = 'trustfund.flux';

export const fluxService = {
  definir(flux: Flux) {
    sessionStorage.setItem(CLE, flux);
  },
  actuel(): Flux {
    return (sessionStorage.getItem(CLE) as Flux) || 'inscription';
  },
};

export const prefixeRole: Record<Role, string> = { beneficiaire: 'b', fournisseur: 'f', financier: 'fi' };

/** Chemin d'un écran d'authentification pour un rôle : auth('fournisseur', 9) → /compte/fournisseur/f-09 */
export function cheminAuth(role: Role, numero: number): string {
  return `/compte/${role}/${prefixeRole[role]}-${String(numero).padStart(2, '0')}`;
}

export const accueilRole: Record<Role, string> = {
  beneficiaire: '/beneficiaire/b-18',
  fournisseur: '/fournisseur/f-20',
  financier: '/financier/fi-18',
};

/** Numéros d'écran de connexion / saisie du PIN (le fournisseur a 2 écrans de plus). */
export const ecranConnexion: Record<Role, number> = { beneficiaire: 16, fournisseur: 18, financier: 16 };
export const ecranSaisiePin: Record<Role, number> = { beneficiaire: 17, fournisseur: 19, financier: 17 };
