/** Données préparées pour l'affichage des écrans (calculées depuis les données saisies, jamais en dur). */
import type { Compte, Dossier, EntreeHistorique, EtatLocal } from '../data/types';
import { soldeDe } from './caisse';
import { dureeAppel } from './contact';
import { formatDateFr, formatFcfa, raccourcirHash } from './format';
import { preuvesService } from './preuves';

export interface LigneHistorique {
  id: string;
  ref?: string;
  titre: string;
  detail: string;
  montant?: string;
  negatif: boolean;
}

/** Une ligne d'historique au format Figma : « 24 nov. 2026  ·  Solana 5Hk3…tR8w ». */
export function ligneHistorique(h: EntreeHistorique): LigneHistorique {
  return {
    id: h.id,
    ref: h.referenceSolana,
    titre: h.titre,
    detail: h.sousTitre,
    montant: h.montant === undefined ? undefined : formatFcfa(h.montant, true),
    negatif: (h.montant ?? 0) < 0,
  };
}

export function historiqueCompte(etat: EtatLocal, compteId: string, limite = 4): LigneHistorique[] {
  return etat.historique
    .filter((h) => h.compteId === compteId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limite)
    .map(ligneHistorique);
}

export const majuscules = (t: string) => t.toLocaleUpperCase('fr-FR');

/** Accueil bénéficiaire : coffre du dossier en cours. */
export function coffreBeneficiaire(etat: EtatLocal, compte: Compte) {
  const dossiers = etat.dossiers.filter((d) => d.beneficiaireId === compte.id);
  const d = dossiers.find((x) => x.etape !== 'cloture' && !x.refus) ?? dossiers[0];
  if (!d) {
    return { montant: formatFcfa(0), ligne: 'Aucun dossier en cours', largeur: 0, info: 'Créez une demande pour démarrer.' };
  }
  const total = d.montantValide ?? d.montantDemande;
  const paye = d.tranches.filter((t) => t.etape === 'paye').reduce((a, t) => a + t.montant, 0);
  const pct = total ? Math.round((paye / total) * 100) : 0;
  const suivante = d.tranches.find((t) => t.etape !== 'paye');
  let info = 'En attente de validation par le financier.';
  if (d.refus) info = `Demande refusée : ${d.refus.motif}`;
  else if (d.etape === 'cloture') info = 'Dossier clôturé.';
  else if (d.complement && !d.tranches.length) info = `Complément demandé : ${d.complement.message}`;
  else if (suivante) info = `Il reste ${formatFcfa(total - paye)} à débloquer sur la tranche ${suivante.index}.`;
  else if (d.tranches.length) info = 'Toutes les tranches sont débloquées.';
  return { montant: formatFcfa(total), ligne: `${d.id}  ·  ${pct} % débloqués`, largeur: pct, info };
}

export interface CarteDossierAccueil {
  id: string;
  titre: string;
  sousTitre: string;
  montant: string;
  roleLabel: string;
  actif: boolean;
  participants: { ini: string; photoId?: string }[];
  extras: number;
}

/** Accueil inspiré : dossiers du bénéficiaire (actifs en cartes, autres en liste). */
export function dossiersAccueilBeneficiaire(etat: EtatLocal, compte: Compte): {
  actifs: CarteDossierAccueil[];
  autres: CarteDossierAccueil[];
} {
  const mes = etat.dossiers
    .filter((d) => d.beneficiaireId === compte.id)
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe));

  const carte = (d: Dossier, actif: boolean): CarteDossierAccueil => {
    const total = d.montantValide ?? d.montantDemande;
    const four = etat.comptes.find((c) => c.id === d.fournisseurId);
    const finId = etat.transactions.find((t) => t.dossierId === d.id)?.financierId
      ?? etat.historique.find((h) => h.dossierId === d.id && h.role === 'financier')?.compteId;
    const fin = etat.comptes.find((c) => c.id === finId);
    const participants = [compte, four, fin]
      .filter((c): c is Compte => !!c)
      .map((c) => ({
        ini: `${(c.prenom[0] ?? '').toUpperCase()}${(c.nom[0] ?? '').toUpperCase()}`,
        photoId: c.photoProfilId,
      }));
    const tranche = d.tranches.find((t) => t.etape !== 'paye') ?? d.tranches[d.tranches.length - 1];
    const sous = tranche ? `Tranche ${tranche.index}` : d.quartier || d.etape;
    return {
      id: d.id,
      titre: d.objet || d.id,
      sousTitre: `${d.id}  ·  ${sous}`,
      montant: formatFcfa(total),
      roleLabel: 'Bénéficiaire',
      actif,
      participants: participants.slice(0, 3),
      extras: Math.max(0, participants.length - 3),
    };
  };

  const actifsSrc = mes.filter((d) => !d.refus && d.etape !== 'cloture');
  const autresSrc = mes.filter((d) => d.refus || d.etape === 'cloture');
  // Si un seul actif : il reste en carte ; les suivants actifs débordent en « autres » après 2.
  const actifs = actifsSrc.slice(0, 2).map((d, i) => carte(d, i === 0));
  const autres = [
    ...actifsSrc.slice(2).map((d) => carte(d, false)),
    ...autresSrc.map((d) => carte(d, false)),
  ];
  return { actifs, autres };
}

export type PhaseLivraison = 'preparation' | 'en_route' | 'a_constater' | 'livree';

/** Quartiers / zones de référence à Lomé (TG). */
export const QUARTIERS_LOME = [
  'Agoè-Nyivé',
  'Adidogomé',
  'Tokoin',
  'Bè',
  'Nyékonakpoè',
  'Kégué',
  'Hédzranawoé',
  'Amoutivé',
  'Kodjoviakopé',
  'Grand Marché',
] as const;

export interface SuiviLivraison {
  dossierId: string;
  objet: string;
  quartier: string;
  /** Point de départ (zone fournisseur / dépôt Lomé). */
  depart: string;
  /** Destination (quartier de livraison). */
  arrivee: string;
  montant: string;
  phase: PhaseLivraison;
  /** Suivi carte actif (conducteur en mouvement). */
  enDirect: boolean;
  /** Aperçu démo Lomé (pas un vrai dossier). */
  apercu?: boolean;
  /** Conservé pour le calcul interne. L’écran ne montre plus de compte à rebours. */
  minutesBase: number;
  /** Ancre ISO du dossier. */
  ancreEta: string;
  /** Statut court, sans heure estimée. */
  eta: string;
  /** Précision du statut. */
  etaDetail: string;
  /** Heure enregistrée, ou « — » tant que rien n’est figé. */
  heureArrivee: string;
  etapeCourante: string;
  partenaire: { id?: string; nom: string; telephone?: string; photoId?: string; ini: string };
  etapes: { cle: PhaseLivraison; label: string; fait: boolean; courant: boolean }[];
}

/** Raccourcit un libellé de lieu togolais pour l’UI. */
export function lieuCourtLome(brut: string | undefined, repli: string): string {
  const t = (brut ?? '').trim();
  if (!t) return repli;
  const premier = t.split(/[·,|/]/)[0]?.trim() ?? t;
  return premier || repli;
}

/** Statut de livraison, sans minute ni heure estimée. */
export function etaLiveLome(_minutesBase: number, _ancreIso: string, phase: PhaseLivraison): {
  minutes: number;
  heure: string;
  eta: string;
  etaDetail: string;
} {
  if (phase === 'preparation') {
    return {
      minutes: 0,
      heure: '—',
      eta: 'Chez le fournisseur',
      etaDetail: 'La commande est préparée à Lomé',
    };
  }
  if (phase === 'a_constater') {
    return {
      minutes: 0,
      heure: '—',
      eta: 'À confirmer',
      etaDetail: 'Le coursier est sur place',
    };
  }
  if (phase === 'livree') {
    return {
      minutes: 0,
      heure: '—',
      eta: 'Livré',
      etaDetail: 'Merci pour votre confiance',
    };
  }
  return {
    minutes: 0,
    heure: '—',
    eta: 'Suivi en direct',
    etaDetail: 'Le coursier se déplace vers vous',
  };
}

const LABELS_PHASE: Record<PhaseLivraison, string> = {
  preparation: 'Préparé',
  en_route: 'En route',
  a_constater: 'À constater',
  livree: 'Livré',
};

function construireSuivi(opts: {
  dossierId: string;
  objet: string;
  quartier: string;
  depart: string;
  arrivee: string;
  montant: string;
  phase: PhaseLivraison;
  ancreEta: string;
  minutesBase: number;
  partenaire: SuiviLivraison['partenaire'];
  apercu?: boolean;
}): SuiviLivraison {
  const { phase } = opts;
  const ordre: PhaseLivraison[] = ['preparation', 'en_route', 'a_constater', 'livree'];
  const idx = ordre.indexOf(phase);
  const live = etaLiveLome(opts.minutesBase, opts.ancreEta, phase);
  return {
    dossierId: opts.dossierId,
    objet: opts.objet,
    quartier: opts.quartier,
    depart: opts.depart,
    arrivee: opts.arrivee,
    montant: opts.montant,
    phase,
    enDirect: phase === 'en_route',
    apercu: opts.apercu,
    minutesBase: opts.minutesBase,
    ancreEta: opts.ancreEta,
    eta: live.eta,
    etaDetail: live.etaDetail,
    heureArrivee: live.heure,
    etapeCourante: LABELS_PHASE[phase],
    partenaire: opts.partenaire,
    etapes: ordre.map((cle, i) => ({
      cle,
      label: LABELS_PHASE[cle],
      fait: i < idx || (phase === 'livree' && i <= idx),
      courant: i === idx,
    })),
  };
}

/** Aperçu live Lomé — Tokoin → quartier du bénéficiaire (ou Agoè-Nyivé). */
export function apercuLivraisonLome(compte?: Compte | null): SuiviLivraison {
  const cleAncre = 'tf.livraison.apercu.ancre';
  let ancre = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(cleAncre) : null;
  if (!ancre) {
    ancre = new Date().toISOString();
    try {
      sessionStorage.setItem(cleAncre, ancre);
    } catch {
      /* ignore */
    }
  }
  const arrivee = lieuCourtLome(compte?.ville ? `${compte.ville}` : undefined, 'Agoè-Nyivé');
  const quartier = arrivee === 'Lomé' ? 'Agoè-Nyivé' : arrivee;
  return construireSuivi({
    dossierId: 'TF-LOME-LIVE',
    objet: 'Matériel scolaire',
    quartier,
    depart: 'Tokoin, Lomé',
    arrivee: `${quartier}, Lomé`,
    montant: formatFcfa(185_000),
    phase: 'en_route',
    ancreEta: ancre,
    minutesBase: 22,
    apercu: true,
    partenaire: {
      nom: 'Koffi Mensah',
      telephone: '+22890123456',
      ini: 'KM',
    },
  });
}

/** Livraison en cours : dossier payé ou en route, prioritaire pour l’accueil. */
export function suiviLivraisonBeneficiaire(etat: EtatLocal, compte: Compte): SuiviLivraison | undefined {
  const mes = etat.dossiers
    .filter((d) => d.beneficiaireId === compte.id && !d.refus)
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  const d =
    mes.find((x) => x.etape === 'paye')
    ?? mes.find((x) => x.etape === 'livre')
    ?? mes.find((x) => x.etape === 'valide' && !!x.fournisseurId)
    ?? undefined;
  if (!d) return undefined;

  const phase: PhaseLivraison =
    d.etape === 'livre' || d.etape === 'cloture' ? 'livree'
    : d.etape === 'paye' ? 'a_constater'
    : d.etape === 'valide' ? 'en_route'
    : 'preparation';

  const four = etat.comptes.find((c) => c.id === d.fournisseurId);
  const nom = four
    ? (four.nomFournisseur || `${four.prenom} ${four.nom}`.trim())
    : d.fournisseurExterneTel || 'Fournisseur';
  const ini = four
    ? `${(four.prenom[0] ?? 'F').toUpperCase()}${(four.nom[0] ?? '').toUpperCase()}`
    : 'F';
  const depart = lieuCourtLome(four?.zoneIntervention || four?.ville, 'Tokoin');
  const arrivee = lieuCourtLome(d.quartier || compte.ville, 'Agoè-Nyivé');
  const ancreEta = d.tranches.find((t) => t.payeLe)?.payeLe ?? d.creeLe;
  const minutesBase = phase === 'en_route' ? 25 : phase === 'preparation' ? 40 : 5;

  return construireSuivi({
    dossierId: d.id,
    objet: d.objet,
    quartier: d.quartier || compte.ville || 'Lomé',
    depart: depart.includes('Lomé') ? depart : `${depart}, Lomé`,
    arrivee: arrivee.includes('Lomé') ? arrivee : `${arrivee}, Lomé`,
    montant: formatFcfa(d.montantValide ?? d.montantDemande),
    phase,
    ancreEta,
    minutesBase,
    partenaire: {
      id: four?.id,
      nom,
      telephone: four?.telephone ?? d.fournisseurExterneTel,
      photoId: four?.photoProfilId,
      ini,
    },
  });
}

/** Recherche dossier / fournisseur depuis le champ code de l’accueil. */
export function chercherCodeAccueil(etat: EtatLocal, compte: Compte, brut: string): Dossier | undefined {
  const q = brut.trim().toLowerCase();
  if (!q) return undefined;
  const mes = etat.dossiers.filter((d) => d.beneficiaireId === compte.id);
  return (
    mes.find((d) => d.id.toLowerCase() === q)
    ?? mes.find((d) => d.id.toLowerCase().includes(q))
    ?? mes.find((d) => d.objet.toLowerCase().includes(q))
    ?? mes.find((d) => {
      const f = etat.comptes.find((c) => c.id === d.fournisseurId);
      return !!f && (
        f.telephone.includes(q.replace(/\s/g, ''))
        || `${f.prenom} ${f.nom}`.toLowerCase().includes(q)
        || (f.nomFournisseur ?? '').toLowerCase().includes(q)
      );
    })
  );
}

export type StatutCommandeAff = 'À préparer' | 'En route' | 'Livrée' | 'Payée';

export function statutCommande(d: Dossier): StatutCommandeAff {
  if (d.etape === 'livre' || d.etape === 'cloture') return 'Livrée';
  if (d.etape === 'paye') return 'Payée';
  return 'À préparer';
}

/** Accueil fournisseur : ventes du mois et commandes récentes. */
export function boutiqueFournisseur(etat: EtatLocal, compte: Compte) {
  const mois = new Date().toISOString().slice(0, 7);
  const ventes = etat.historique
    .filter((h) => h.compteId === compte.id && h.montant && h.montant > 0 && h.date.startsWith(mois))
    .reduce((a, h) => a + (h.montant ?? 0), 0);
  const dossiers = etat.dossiers.filter((d) => d.fournisseurId === compte.id);
  const livrees = dossiers.filter((d) => d.etape === 'livre' || d.etape === 'cloture').length;
  const commandes = dossiers
    .slice()
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe))
    .slice(0, 4)
    .map((d) => {
      const benef = etat.comptes.find((c) => c.id === d.beneficiaireId);
      return {
        id: d.id,
        titre: `${d.id}  ·  ${d.objet}`,
        detail: [benef?.structure, d.quartier].filter(Boolean).join('  ·  '),
        statut: statutCommande(d),
      };
    });
  return {
    ventes: formatFcfa(ventes),
    ligne: `Solde ${formatFcfa(soldeDe(etat.mouvements, compte.id))}  ·  ${livrees} livrée${livrees > 1 ? 's' : ''}`,
    largeur: dossiers.length ? Math.round((livrees / dossiers.length) * 100) : 0,
    commandes,
  };
}

/** Colis du fournisseur : ceux à prendre d’abord, puis les livraisons déjà faites. */
export function colisFournisseur(etat: EtatLocal, compte: Compte): SuiviLivraison[] {
  const rang = (e: Dossier['etape']) => (e === 'livre' || e === 'cloture' ? 1 : 0);
  return etat.dossiers
    .filter((d) => d.fournisseurId === compte.id && !d.refus)
    .slice()
    .sort((a, b) => rang(a.etape) - rang(b.etape) || b.creeLe.localeCompare(a.creeLe))
    .map((d) => {
      const benef = etat.comptes.find((c) => c.id === d.beneficiaireId);
      const phase: PhaseLivraison =
        d.etape === 'livre' || d.etape === 'cloture' ? 'livree'
        : d.etape === 'paye' ? 'en_route'
        : 'preparation';
      const depart = lieuCourtLome(compte.zoneIntervention || compte.ville, 'Tokoin');
      const arrivee = lieuCourtLome(d.quartier || benef?.ville, 'Lomé');
      const nom = benef
        ? (`${benef.prenom} ${benef.nom}`.trim() || benef.structure || 'Client')
        : 'Client';
      const ini = benef
        ? `${(benef.prenom[0] ?? 'C').toUpperCase()}${(benef.nom[0] ?? '').toUpperCase()}`
        : 'C';
      return construireSuivi({
        dossierId: d.id,
        objet: d.objet,
        quartier: d.quartier || benef?.ville || 'Lomé',
        depart: depart.includes('Lomé') ? depart : `${depart}, Lomé`,
        arrivee: arrivee.includes('Lomé') ? arrivee : `${arrivee}, Lomé`,
        montant: formatFcfa(d.montantValide ?? d.montantDemande),
        phase,
        ancreEta: d.creeLe,
        minutesBase: phase === 'en_route' ? 25 : 10,
        partenaire: {
          id: benef?.id,
          nom,
          telephone: benef?.telephone,
          photoId: benef?.photoProfilId,
          ini,
        },
      });
    });
}

const MOIS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];

/** Accueil financier : fonds, engagements, décaissements et évolution sur 6 mois. */
export function fondsFinancier(etat: EtatLocal, compte: Compte) {
  const txs = etat.transactions.filter((t) => t.financierId === compte.id);
  const decaisse = txs.reduce((a, t) => a + t.montant, 0);
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const decaisseJour = txs.filter((t) => t.date.startsWith(aujourdhui)).reduce((a, t) => a + t.montant, 0);
  const valides = etat.dossiers.filter((d) => d.montantValide);
  const engage = valides.reduce((a, d) => a + (d.montantValide ?? 0), 0);
  const maintenant = new Date();
  const mois = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth() - 5 + i, 1);
    const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { libelle: MOIS[d.getMonth()], valeur: txs.filter((t) => t.date.startsWith(cle)).reduce((a, t) => a + t.montant, 0) };
  });
  const max = Math.max(...mois.map((m) => m.valeur), 0);
  return {
    sequestre: formatFcfa(Math.max(0, engage - decaisse)),
    ligne: `${formatFcfa(soldeDe(etat.mouvements, compte.id))} disponibles  ·  Recharger`,
    engage: formatFcfa(engage),
    programmes: `Programmes ${maintenant.getFullYear()}`,
    decaisse: formatFcfa(decaisse),
    jour: `Dont ${formatFcfa(decaisseJour)} aujourd’hui`,
    mois: mois.map((m) => ({ libelle: m.libelle, hauteur: max ? Math.max(4, Math.round((20 * m.valeur) / max)) : 4 })),
  };
}

export const ETAPES: Record<Dossier['etape'], string> = { demande: 'Demandé', valide: 'Validé', paye: 'Payé', livre: 'Livré', cloture: 'Clôturé' };

/** Dossiers que le financier doit examiner (demandés, ni refusés ni en litige). */
export const aExaminer = (etat: EtatLocal) => etat.dossiers.filter((d) => d.etape === 'demande' && !d.refus && !d.litige);

/** Prochaine tranche à verser d'un dossier validé. */
export const trancheAVerser = (d?: Dossier) =>
  d && !d.refus && d.etape !== 'cloture' ? d.tranches.find((t) => t.etape !== 'paye') : undefined;

/** Dossiers validés qui ont encore une tranche à verser. */
export const aVerser = (etat: EtatLocal) => etat.dossiers.filter((d) => d.tranches.length > 0 && trancheAVerser(d));

export function nomFournisseur(etat: EtatLocal, d?: Dossier): string {
  if (!d) return '';
  const f = etat.comptes.find((c) => c.id === d.fournisseurId);
  return f ? f.nomFournisseur || f.structure : d.fournisseurExterneTel ? `Sans compte · ${d.fournisseurExterneTel}` : '';
}

export const structureDe = (etat: EtatLocal, d?: Dossier) => etat.comptes.find((c) => c.id === d?.beneficiaireId)?.structure ?? '';

/** Date longue + heure (GMT = heure de Lomé), ex. « 24 novembre 2026  ·  14:40 GMT ». */
export function dateHeureLongue(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lome' });
  const h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' });
  return `${date}  ·  ${h} GMT`;
}

/** Lignes de FI-19 : sorties (décaissements), entrées (dépôts) et engagements, les plus récentes d'abord. */
export function lignesTransactions(etat: EtatLocal, compteId: string) {
  return etat.historique
    .filter((h) => h.compteId === compteId && h.montant !== undefined)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((h) => {
      const engagement = h.titre.startsWith('Engagement');
      const nature: 'sortie' | 'entree' | 'engagement' = engagement ? 'engagement' : (h.montant ?? 0) < 0 ? 'sortie' : 'entree';
      return {
        id: h.id,
        ref: h.referenceSolana,
        nature,
        titre: h.titre.replace(/^(Décaissement|Engagement) /, '$1  ·  '),
        detail: [formatDateFr(h.date), h.referenceSolana ? raccourcirHash(h.referenceSolana) : h.dossierId].filter(Boolean).join('  ·  '),
        montant: engagement ? formatFcfa(h.montant ?? 0) : formatFcfa(h.montant ?? 0, true),
      };
    });
}

/** Dossier affiché côté bénéficiaire : celui ouvert, sinon le plus récent en cours (non refusé), sinon le plus récent. */
export function dossierBeneficiaire(etat: EtatLocal, compteId: string, courant?: string): Dossier | undefined {
  const mes = etat.dossiers.filter((d) => d.beneficiaireId === compteId).sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  return mes.find((d) => d.id === courant) ?? mes.find((d) => !d.refus && d.etape !== 'cloture') ?? mes[0];
}

/** Dossier affiché côté fournisseur : celui ouvert s’il le concerne, sinon le plus récent à préparer ou payé. */
export function dossierFournisseur(etat: EtatLocal, compteId: string, courant?: string): Dossier | undefined {
  const mes = etat.dossiers.filter((d) => d.fournisseurId === compteId && !d.refus).sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  return mes.find((d) => d.id === courant) ?? mes.find((d) => d.etape === 'valide' || d.etape === 'paye') ?? mes[0];
}

export const nomComplet = (etat: EtatLocal, id?: string) => {
  const c = etat.comptes.find((x) => x.id === id);
  return c ? `${c.prenom} ${c.nom}`.trim() : '';
};

/** Financier du dossier : celui qui a versé, sinon celui qui a validé. */
export function financierDe(etat: EtatLocal, d?: Dossier): string {
  if (!d) return '';
  const tx = etat.transactions.find((t) => t.dossierId === d.id);
  const h = etat.historique.find((x) => x.dossierId === d.id && x.role === 'financier');
  return nomComplet(etat, tx?.financierId ?? h?.compteId);
}

/** Heure de Lomé « 09:12 ». */
export const heureLome = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' });

/** « 24 novembre 2026 · 14:37 » (heure de Lomé). */
export const dateLongueHeure = (iso: string) =>
  `${new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lome' })} · ${heureLome(iso)}`;

/** Montant court « 3,15 M FCFA ». */
export function millionsFcfa(n: number): string {
  if (Math.abs(n) < 1_000_000) return formatFcfa(n);
  return `${(n / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} M FCFA`;
}

/** Pastille de graphique : « 1,85 M », « 420 k », « 800 ». */
export function montantCourt(n: number): string {
  const abs = Math.abs(n);
  const signe = n < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const v = abs / 1_000_000;
    return `${signe}${v.toLocaleString('fr-FR', { maximumFractionDigits: v >= 10 ? 1 : 2 })} M`;
  }
  if (abs >= 10_000) {
    return `${signe}${Math.round(abs / 1_000).toLocaleString('fr-FR')} k`;
  }
  return `${signe}${Math.round(abs).toLocaleString('fr-FR')}`;
}

export type Periode = 'mois' | 'trimestre' | 'annee';

/** Analytique financier (FI-31) : décaissements de la période, évolution cumulée et barres sur 6 mois. */
export function analytiqueFinancier(etat: EtatLocal, compteId: string, periode: Periode, maintenant = new Date()) {
  const txs = etat.transactions.filter((t) => t.financierId === compteId);
  const debut = (decalage: number) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
    if (periode === 'mois') d.setMonth(d.getMonth() - decalage);
    if (periode === 'trimestre') d.setMonth(Math.floor(d.getMonth() / 3) * 3 - 3 * decalage);
    if (periode === 'annee') d.setFullYear(d.getFullYear() - decalage, 0, 1);
    return d;
  };
  const somme = (a: Date, b: Date) => txs.filter((t) => new Date(t.date) >= a && new Date(t.date) < b).reduce((s, t) => s + t.montant, 0);
  const fin = new Date(maintenant.getTime() + 1);
  const actuel = somme(debut(0), fin);
  const precedent = somme(debut(1), debut(0));
  const variation = precedent ? Math.round(((actuel - precedent) / precedent) * 100) : undefined;
  const nomMois = maintenant.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'Africa/Lome' });
  const libelle = periode === 'mois' ? nomMois : periode === 'trimestre' ? `T${Math.floor(maintenant.getMonth() / 3) + 1} ${maintenant.getFullYear()}` : String(maintenant.getFullYear());
  const mois = Array.from({ length: 6 }, (_, i) => {
    const a = new Date(maintenant.getFullYear(), maintenant.getMonth() - 5 + i, 1);
    const b = new Date(maintenant.getFullYear(), maintenant.getMonth() - 4 + i, 1);
    return { libelle: MOIS[a.getMonth()], valeur: somme(a, b) };
  });
  const max = Math.max(0, ...mois.map((m) => m.valeur));
  const avant = somme(new Date(maintenant.getFullYear(), maintenant.getMonth() - 6, 1), new Date(maintenant.getFullYear(), maintenant.getMonth() - 5, 1));
  let cumul = txs.filter((t) => new Date(t.date) < new Date(maintenant.getFullYear(), maintenant.getMonth() - 5, 1)).reduce((s, t) => s + t.montant, 0);
  const points = mois.map((m) => (cumul += m.valeur));
  const pmax = Math.max(...points);
  const pmin = Math.min(...points);
  const plat = pmax === pmin;
  const span = Math.max(1, pmax - pmin);
  const engage = etat.dossiers.filter((d) => d.montantValide).reduce((s, d) => s + (d.montantValide ?? 0), 0);
  return {
    titre: periode === 'mois' ? 'DÉCAISSÉ CE MOIS-CI' : periode === 'trimestre' ? 'DÉCAISSÉ CE TRIMESTRE' : 'DÉCAISSÉ CETTE ANNÉE',
    montant: formatFcfa(actuel),
    variation: variation === undefined ? '' : `${variation > 0 ? '+' : ''}${variation} %`,
    detail: `Décaissements · ${libelle}`,
    portefeuille: millionsFcfa(engage),
    barres: mois.map((m) => ({
      libelle: m.libelle,
      valeur: m.valeur,
      court: montantCourt(m.valeur),
      hauteur: max ? Math.max(6, Math.round((105 * m.valeur) / max)) : 6,
    })),
    /** Écart avec le mois précédent : barres au-dessus ou en dessous de zéro. */
    variations: mois.map((m, i) => {
      const ecart = m.valeur - (i === 0 ? avant : mois[i - 1].valeur);
      const corps = montantCourt(Math.abs(ecart));
      return { libelle: m.libelle, ecart, court: ecart > 0 ? `+${corps}` : ecart < 0 ? `-${corps}` : corps };
    }),
    /** points de la courbe dans un cadre 300 × 110 */
    courbe: points.map((v, i) => [Math.round(8 + i * 56.4), plat ? 55 : Math.round(90 - ((v - pmin) / span) * 68)] as [number, number]),
  };
}

/** Dossiers dont le financier doit voir le récit : les siens, et ceux déjà engagés sans financier nommé. */
export function dossiersPourRecap(etat: EtatLocal, compteId: string): Dossier[] {
  return etat.dossiers
    .filter((d) => !d.refus && (d.financierId === compteId || (!d.financierId && d.etape !== 'demande')))
    .sort((a, b) => (b.clotureLe ?? b.creeLe).localeCompare(a.clotureLe ?? a.creeLe));
}

function nomPersonne(etat: EtatLocal, id: string | undefined, repli: string): string {
  const c = etat.comptes.find((x) => x.id === id);
  if (!c) return repli;
  return c.nomFournisseur || c.structure || `${c.prenom} ${c.nom}`.trim() || repli;
}

/** Récit complet d’un dossier pour le financier : faits, versements, messages et appels. */
export function recapDossier(etat: EtatLocal, dossierId: string) {
  const d = etat.dossiers.find((x) => x.id === dossierId);
  if (!d) return undefined;
  const benef = etat.comptes.find((c) => c.id === d.beneficiaireId);
  const faits: { id: string; titre: string; detail: string }[] = [
    { id: 'cree', titre: 'Demande envoyée', detail: `${dateHeureLongue(d.creeLe)} · ${formatFcfa(d.montantDemande)}` },
  ];
  if (d.resumeEchange || d.resume?.objet) {
    faits.push({
      id: 'resume',
      titre: 'Résumé de l’échange',
      detail: d.resumeEchange || [d.resume?.objet, d.resume?.prix].filter(Boolean).join(' · '),
    });
  }
  if (d.montantValide) faits.push({ id: 'valide', titre: 'Montant engagé', detail: formatFcfa(d.montantValide) });
  d.tranches.forEach((t, i) => {
    faits.push({
      id: t.id,
      titre: t.etape === 'paye' ? `Tranche ${i + 1} versée` : `Tranche ${i + 1} en attente`,
      detail: [formatFcfa(t.montant), t.payeLe ? dateHeureLongue(t.payeLe) : 'Pas encore versée'].join(' · '),
    });
  });
  if (d.etape === 'livre' || d.etape === 'cloture') {
    faits.push({
      id: 'livre',
      titre: 'Livraison faite',
      detail: `${d.objet} · ${d.quartier || benef?.ville || 'Lomé'}${d.clotureLe ? ` · ${dateHeureLongue(d.clotureLe)}` : ''}`,
    });
  }
  if (d.clotureLe) faits.push({ id: 'cloture', titre: 'Dossier clôturé', detail: dateHeureLongue(d.clotureLe) });
  if (d.litige) {
    faits.push({
      id: 'litige',
      titre: d.litige.traiteLe ? 'Litige tranché' : 'Litige ouvert',
      detail: d.litige.decision || d.litige.motif,
    });
  }
  const preuves = preuvesService.lister(d.id).sort((a, b) => a.captureLe.localeCompare(b.captureLe));
  preuves.forEach((p, i) => {
    faits.push({
      id: `preuve-${p.id}`,
      titre: i === 0 ? 'Preuve photo' : `Preuve photo ${i + 1}`,
      detail: `${dateHeureLongue(p.captureLe)} · ${p.enFile ? 'En file hors ligne' : 'Reçue'} · ${ETAPES[p.etape]}`,
    });
  });
  const echanges = (etat.echanges ?? [])
    .filter((x) => x.dossierId === d.id || x.fil === d.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    id: d.id,
    objet: d.objet,
    etape: ETAPES[d.etape],
    fait: d.etape === 'livre' || d.etape === 'cloture',
    montant: formatFcfa(d.montantValide ?? d.montantDemande),
    beneficiaire: nomPersonne(etat, d.beneficiaireId, 'Bénéficiaire'),
    fournisseur: nomPersonne(etat, d.fournisseurId, d.fournisseurExterneTel || 'Fournisseur'),
    lieu: d.quartier || benef?.ville || 'Lomé',
    faits,
    preuves: preuves.map((p) => ({
      id: p.id,
      titre: `Photo · ${ETAPES[p.etape]}`,
      detail: p.enFile ? 'En file hors ligne' : 'Reçue dans TrustFund',
      date: dateHeureLongue(p.captureLe),
    })),
    echanges: echanges.map((x) => ({
      id: x.id,
      titre: x.type === 'appel' ? `Appel · ${dureeAppel(x.date, x.fin)}` : 'Message',
      detail: x.type === 'appel'
        ? `${nomPersonne(etat, x.deId, '—')} → ${nomPersonne(etat, x.versId, '—')}`
        : `${nomPersonne(etat, x.deId, '—')} · ${x.texte}`,
      date: dateHeureLongue(x.date),
    })),
  };
}
