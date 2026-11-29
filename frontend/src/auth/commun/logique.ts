import { useLocation } from 'react-router-dom';
import type { Role } from '../../data/types';
import { comptesService } from '../../services/comptes';
import { fluxService } from '../../services/flux';
import { afficherTel } from '../../services/format';
import { lireEtat } from '../../services/stockage';

/** Rôle de l'écran d'authentification courant (d'après l'URL /compte/<rôle>/…). */
export function useRoleAuth(): Role {
  const { pathname } = useLocation();
  const m = pathname.match(/^\/compte\/(beneficiaire|fournisseur|financier)\//);
  return (m?.[1] as Role) ?? 'beneficiaire';
}

/** Téléphone du parcours en cours (inscription ou PIN oublié), au format affiché. */
export function telephoneEnCours(): string {
  const e = lireEtat();
  const tel =
    fluxService.actuel() === 'inscription'
      ? e.inscriptionEnCours?.telephone
      : e.comptes.find((c) => c.id === e.session?.compteId)?.telephone;
  return tel ? afficherTel(tel) : '';
}

/** Compte mémorisé (dernière connexion) pour « Bonjour, … ». */
export function compteMemorise() {
  const e = lireEtat();
  return e.session ? comptesService.parId(e.session.compteId) ?? null : null;
}

export function prenomInscription(): string {
  return lireEtat().inscriptionEnCours?.prenom ?? '';
}
