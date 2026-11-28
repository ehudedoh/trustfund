/** Dossier / transaction « ouverts » à l'écran (choisis en touchant une ligne), gardés le temps de la session. */
const CLE = 'trustfund.courant';

interface Courant {
  dossier?: string;
  tx?: string;
  fournisseur?: string;
  /** contexte de la photo à prendre (B-36) : 'complement' | 'livraison' | 'demande' */
  preuve?: string;
  /** photo conservée hors connexion, en attente de la suite du parcours */
  preuveId?: string;
  /** filtres de l’annuaire (B-34 → B-33) */
  filtre?: { motCle: string; zone: string };
  /** résumé ouvert côté fournisseur : « b:<bénéficiaire> » ou « d:<dossier> » */
  resume?: string;
  /** tranche dont on affiche le reçu */
  tranche?: number;
}

function lire(): Courant {
  try {
    return JSON.parse(sessionStorage.getItem(CLE) ?? '{}');
  } catch {
    return {};
  }
}

export const courantService = {
  dossier: () => lire().dossier,
  tx: () => lire().tx,
  ouvrirDossier(id: string) {
    sessionStorage.setItem(CLE, JSON.stringify({ ...lire(), dossier: id }));
  },
  fournisseur: () => lire().fournisseur,
  ouvrirFournisseur(id: string) {
    sessionStorage.setItem(CLE, JSON.stringify({ ...lire(), fournisseur: id }));
  },
  lire: (): Courant => lire(),
  maj(patch: Partial<Courant>) {
    sessionStorage.setItem(CLE, JSON.stringify({ ...lire(), ...patch }));
  },
  ouvrirTx(id: string) {
    sessionStorage.setItem(CLE, JSON.stringify({ ...lire(), tx: id }));
  },
};
