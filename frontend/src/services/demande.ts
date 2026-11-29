/** Brouillon local jusqu'à l'envoi, puis projet réel côté FastAPI. */
import type { Compte, Dossier, ResumeEchange } from '../data/types';
import { dossiersService } from './dossiers';
import { brouillonService } from './historique';
import { preuvesService } from './preuves';

export interface BrouillonDemande {
  objet: string;
  montant: string;
  quartier: string;
  description: string;
  fournisseurId?: string;
  fournisseurExterneTel?: string;
  photoDevis?: string;
  photoParcelle?: string;
  resume?: ResumeEchange;
}

const cle = (compteId: string) => `demande:${compteId}`;
export const refBrouillon = (compteId: string) => `brouillon:${compteId}`;

function gps(): Promise<{ lat: number; lng: number } | undefined> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(undefined);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(undefined),
      { timeout: 8000 },
    );
  });
}

export const demandeService = {
  lire(compteId: string): BrouillonDemande {
    return brouillonService.get<BrouillonDemande>(cle(compteId)) ?? { objet: '', montant: '', quartier: '', description: '' };
  },
  ecrire(compteId: string, patch: Partial<BrouillonDemande>) {
    brouillonService.set(cle(compteId), { ...demandeService.lire(compteId), ...patch });
  },
  async envoyer(compte: Compte): Promise<Dossier> {
    const b = demandeService.lire(compte.id);
    const pos = await gps();
    const d = await dossiersService.creer({
      beneficiaireId: compte.id,
      objet: b.objet.trim(),
      montantDemande: Number(b.montant),
      quartier: b.quartier.trim(),
      description: b.description.trim(),
      fournisseurId: b.fournisseurId,
      fournisseurExterneTel: b.fournisseurExterneTel,
      resume: b.resume,
      latitude: pos?.lat,
      longitude: pos?.lng,
    });
    preuvesService.reattribuer(refBrouillon(compte.id), d.id);
    brouillonService.clear(cle(compte.id));
    return d;
  },
};
