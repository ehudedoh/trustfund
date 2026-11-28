/** Les 3 rôles de TrustFund (aucun autre rôle). */
export type Role = 'beneficiaire' | 'fournisseur' | 'financier';

export type EtapeDossier = 'demande' | 'valide' | 'paye' | 'livre' | 'cloture';

export type StatutInscriptionFournisseur = 'en_attente' | 'valide' | 'a_corriger' | 'refuse';

export type StatutCommande = 'a_preparer' | 'en_route' | 'livree' | 'payee' | 'desaccord';

export interface Compte {
  id: string;
  role: Role;
  prenom: string;
  nom: string;
  /** Identifiant de connexion, format +228XXXXXXXX */
  telephone: string;
  /** Renseignés quand le compte a été ouvert avec Google. */
  email?: string;
  googleId?: string;
  telephonesSecondaires: string[];
  structure: string;
  structuresSecondaires: string[];
  ville: string;
  /** SHA-256 hex du PIN + sel */
  pinHash: string;
  pinSalt: string;
  /** Clé IndexedDB de la photo de profil, si présente */
  photoProfilId?: string;
  creeLe: string;
  /** Champs fournisseur (cahier §3) */
  nomFournisseur?: string;
  activite?: string;
  zoneIntervention?: string;
  compteSolana?: string;
  statutInscription?: StatutInscriptionFournisseur;
  motifRefus?: string;
  /** Suspension par l’administrateur (cahier §2.4, §9.4). */
  suspendu?: { motif: string; date: string };
}

export interface Session {
  compteId: string;
  role: Role;
  pinValide: boolean;
}

export interface Tranche {
  id: string;
  index: number;
  montant: number;
  etape: EtapeDossier;
  /** Score saisi (à définir cahier §2.2) — seuil 80 % */
  score?: number;
  elementsScore?: string;
  conversion?: {
    source: string;
    taux: number;
    date: string;
  };
  referenceSolana?: string;
  payeLe?: string;
}

export interface PreuveMeta {
  id: string;
  dossierId: string;
  etape: EtapeDossier;
  trancheId?: string;
  /** Horodatage réel de la capture */
  captureLe: string;
  envoyeLe?: string;
  enFile: boolean;
}

/** Résumé de l’échange bénéficiaire ↔ fournisseur (B-29 / F-25), joint au dossier. */
export interface ResumeEchange {
  objet: string;
  prix: string;
  statut: 'redaction' | 'envoye' | 'confirme' | 'desaccord';
  date?: string;
  desaccord?: { element: string; precision: string; date: string };
}

export interface Dossier {
  id: string;
  beneficiaireId: string;
  fournisseurId?: string;
  /** Fournisseur sans compte : numéro seul (cahier §5) */
  fournisseurExterneTel?: string;
  objet: string;
  montantDemande: number;
  montantValide?: number;
  quartier: string;
  description: string;
  resumeEchange: string;
  resume?: ResumeEchange;
  etape: EtapeDossier;
  tranches: Tranche[];
  litige?: {
    ouvertPar: Role;
    motif: string;
    description: string;
    ouvertLe: string;
    traiteLe?: string;
    decision?: string;
    reponseFournisseur?: { element: string; precision: string; date: string };
  };
  creeLe: string;
  /** Refus explicite du financier (le dossier est conservé) */
  refus?: { motif: string; date: string };
  /** Complément demandé par le financier */
  complement?: { message: string; date: string; demandePar?: string; photoId?: string; fourniLe?: string };
  clotureLe?: string;
  signalementFournisseurExterne?: boolean;
  /** Financier qui a engagé les fonds. Le versement part de son solde. */
  financierId?: string;
}

/** Livre de caisse. Le montant est toujours un entier FCFA strictement positif. */
export interface Mouvement {
  id: string;
  date: string;
  nature: 'recharge' | 'versement' | 'retrait';
  montant: number;
  /** Compte débité. Absent quand l’argent entre de l’extérieur. */
  debitId?: string;
  /** Compte crédité. Absent quand l’argent sort vers l’extérieur. */
  creditId?: string;
  dossierId?: string;
  trancheIndex?: number;
  /** Référence du dépôt, ou numéro qui reçoit le retrait. */
  reference?: string;
  moyen?: 'flooz' | 'tmoney' | 'virement';
}

export interface Commande {
  id: string;
  dossierId: string;
  fournisseurId: string;
  statut: StatutCommande;
}

export interface EntreeHistorique {
  id: string;
  compteId: string;
  role: Role;
  titre: string;
  sousTitre: string;
  montant?: number;
  referenceSolana?: string;
  date: string;
  dossierId?: string;
}

export interface NotificationLocale {
  id: string;
  compteId: string;
  titre: string;
  message: string;
  date: string;
  lue: boolean;
  dossierId?: string;
  /** Cible à ouvrir (ex. « b:<bénéficiaire> » pour un résumé à confirmer) */
  ref?: string;
}

export interface TransactionLocale {
  id: string;
  dossierId: string;
  trancheId: string;
  montant: number;
  hash: string;
  date: string;
  financierId: string;
  beneficiaireId: string;
}

/** Appel ou SMS passé dans l’application (jamais le téléphone). */
export interface EchangeApp {
  id: string;
  /** Dossier, ou « avant:<bénéficiaire>:<fournisseur> » tant que le dossier n’existe pas. */
  fil: string;
  dossierId?: string;
  deId: string;
  versId?: string;
  type: 'sms' | 'appel';
  texte: string;
  date: string;
  /** Fin de l’appel. */
  fin?: string;
}

/** État global persisté — toujours démarrer vide. */
export interface EtatLocal {
  comptes: Compte[];
  session: Session | null;
  dossiers: Dossier[];
  commandes: Commande[];
  historique: EntreeHistorique[];
  notifications: NotificationLocale[];
  transactions: TransactionLocale[];
  /** Entrées et sorties de caisse. Le solde d’un compte se calcule ici. */
  mouvements: Mouvement[];
  /** Brouillons de formulaires (ex. nouvelle demande) */
  brouillons: Record<string, unknown>;
  /** Appels et SMS tenus dans l’application. */
  echanges: EchangeApp[];
  /** Inscription en cours (avant compte finalisé) */
  inscriptionEnCours: Partial<Compte> & { role?: Role; telephone?: string } | null;
  pinEnCours?: string;
}

export const ETAT_INITIAL: EtatLocal = {
  comptes: [],
  session: null,
  dossiers: [],
  commandes: [],
  historique: [],
  notifications: [],
  transactions: [],
  mouvements: [],
  brouillons: {},
  echanges: [],
  inscriptionEnCours: null,
};

export const libellesRoles: Record<Role, string> = {
  beneficiaire: 'Bénéficiaire',
  fournisseur: 'Fournisseur',
  financier: 'Financier',
};
