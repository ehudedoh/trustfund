/** Brouillon de la nouvelle demande (B-19 → B-22), gardé dans l'état local jusqu'à l'envoi. */
import type { Compte, Dossier, ResumeEchange } from '../data/types';
import { dossiersService } from './dossiers';
import { brouillonService } from './historique';
import { preuvesService } from './preuves';

export interface BrouillonDemande {
  objet: string;
  montant: string; // chiffres seulement
  quartier: string;
  description: string;
  fournisseurId?: string;
  fournisseurExterneTel?: string;
  /** id des photos prises dans l'application (preuvesService) */
  photoDevis?: string;
  photoParcelle?: string;
  /** résumé de l’échange avec le fournisseur (B-29 → B-30) */
  resume?: ResumeEchange;
}

const cle = (compteId: string) => `demande:${compteId}`;
export const refBrouillon = (compteId: string) => `brouillon:${compteId}`;

export const demandeService = {
  lire(compteId: string): BrouillonDemande {
    return brouillonService.get<BrouillonDemande>(cle(compteId)) ?? { objet: '', montant: '', quartier: '', description: '' };
  },
  ecrire(compteId: string, patch: Partial<BrouillonDemande>) {
    brouillonService.set(cle(compteId), { ...demandeService.lire(compteId), ...patch });
  },
  envoyer(compte: Compte): Dossier {
    const b = demandeService.lire(compte.id);
    const d = dossiersService.creer({
      beneficiaireId: compte.id,
      objet: b.objet.trim(),
      montantDemande: Number(b.montant),
      quartier: b.quartier.trim(),
      description: b.description.trim(),
      fournisseurId: b.fournisseurId,
      fournisseurExterneTel: b.fournisseurExterneTel,
      resume: b.resume,
    });
    preuvesService.reattribuer(refBrouillon(compte.id), d.id);
    brouillonService.clear(cle(compte.id));
    return d;
  },
};
