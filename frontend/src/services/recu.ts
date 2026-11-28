/** Reçu PDF d’une tranche payée (B-42 bénéficiaire, F-39 fournisseur), généré sur l’appareil, sans dépendance. */
import type { Dossier, EtatLocal, Tranche } from '../data/types';
import { formatFcfa, raccourcirHash } from './format';

export interface Recu {
  numero: string;
  titre: string;
  montant: string;
  lignes: [string, string][];
  hash: string;
  fichier: string;
  dossier: Dossier;
  tranche: Tranche;
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const seq = (id: string) => id.split('-')[2] ?? id;

/** « 26 nov. 2026 · 14:32 » (heure de Lomé). */
export function dateHeureCourte(iso: string): string {
  const d = new Date(iso);
  const j = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lome' });
  const h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lome' });
  return `${j} · ${h}`;
}

/** Tranche payée à afficher : celle demandée, sinon la dernière payée. */
export function tranchePayee(d?: Dossier, index?: number): Tranche | undefined {
  if (!d) return undefined;
  const payees = d.tranches.filter((t) => t.etape === 'paye' && t.payeLe);
  return payees.find((t) => t.index === index) ?? payees.sort((a, b) => (b.payeLe ?? '').localeCompare(a.payeLe ?? ''))[0];
}

export function recuBeneficiaire(etat: EtatLocal, d: Dossier, t: Tranche): Recu {
  const f = etat.comptes.find((c) => c.id === d.fournisseurId);
  const fournisseur = f ? [f.nomFournisseur || f.structure, f.zoneIntervention || f.ville].filter(Boolean).join(', ') : d.fournisseurExterneTel ?? '';
  return {
    numero: `TF-R-${seq(d.id)}-${pad2(t.index)}`,
    titre: `Tranche ${t.index} débloquée`,
    montant: formatFcfa(t.montant),
    lignes: [['Dossier', d.id], ['Fournisseur', fournisseur], ['Date', dateHeureCourte(t.payeLe ?? '')], ['Transaction Solana', raccourcirHash(t.referenceSolana ?? '')]],
    hash: t.referenceSolana ?? '',
    fichier: `recu_${d.id}_T${t.index}.pdf`,
    dossier: d,
    tranche: t,
  };
}

export function recuFournisseur(etat: EtatLocal, d: Dossier, t: Tranche): Recu {
  const b = etat.comptes.find((c) => c.id === d.beneficiaireId);
  return {
    numero: `TF-F-${seq(d.id)}-${pad2(t.index)}`,
    titre: 'Paiement reçu',
    montant: formatFcfa(t.montant),
    lignes: [['Commande', d.id], ['Client', [b?.structure, d.quartier].filter(Boolean).join(', ')], ['Date', dateHeureCourte(t.payeLe ?? '')], ['Transaction Solana', raccourcirHash(t.referenceSolana ?? '')]],
    hash: t.referenceSolana ?? '',
    fichier: t.index === 1 ? `recu_fonds_${d.id}.pdf` : `recu_fonds_${d.id}_T${t.index}.pdf`,
    dossier: d,
    tranche: t,
  };
}

// ---------- PDF ticket (Helvetica, WinAnsi), même motif que l’écran ----------
const WIN: Record<string, number> = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97 };
function octets(t: string): number[] {
  const out: number[] = [];
  for (const ch of t.normalize('NFC')) {
    const c = ch.codePointAt(0) ?? 63;
    if (ch === '\u202f' || ch === '\u00a0') out.push(32);
    else if (WIN[ch]) out.push(WIN[ch]);
    else if (c < 256) out.push(c);
    else out.push(63);
  }
  return out;
}
const lit = (t: string) =>
  octets(t)
    .map((b) => (b === 40 || b === 41 || b === 92 ? `\\${String.fromCharCode(b)}` : b > 126 || b < 32 ? `\\${b.toString(8).padStart(3, '0')}` : String.fromCharCode(b)))
    .join('');

/** Même code-barres que le ticket affiché. */
function motifsPdf(valeur: string): { largeur: number; noir: boolean }[] {
  const src = (valeur || 'TF').replace(/\s/g, '');
  const out: { largeur: number; noir: boolean }[] = [];
  let h = 2166136261;
  for (let i = 0; i < 46; i++) {
    h = Math.imul(h ^ src.charCodeAt(i % src.length) ^ i * 13, 16777619);
    const u = h >>> 0;
    out.push({ largeur: 1 + (u % 3), noir: true });
    out.push({ largeur: 1 + ((u >>> 3) % 2), noir: false });
  }
  return out;
}

function chiffresPdf(valeur: string): string {
  let h = 0;
  for (const ch of valeur) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const base = `${valeur.replace(/\D/g, '')}${h}`.padEnd(13, '0').slice(0, 13);
  return `${base.slice(0, 1)}   ${base.slice(1, 8)}   ${base.slice(8)}`;
}

function largeurTexte(texte: string, taille: number, gras: boolean): number {
  let u = 0;
  for (const ch of texte) {
    if (ch === ' ') u += 278;
    else if (ch >= '0' && ch <= '9') u += 556;
    else if (ch >= 'A' && ch <= 'Z') u += gras ? 700 : 640;
    else if ('iljt.,:;!\'|'.includes(ch)) u += 280;
    else if ('mwMW@%'.includes(ch)) u += gras ? 920 : 840;
    else u += gras ? 560 : 500;
  }
  return (u / 1000) * taille;
}

function tronquer(texte: string, taille: number, gras: boolean, max: number): string {
  if (largeurTexte(texte, taille, gras) <= max) return texte;
  let s = texte;
  while (s.length > 1 && largeurTexte(`${s}…`, taille, gras) > max) s = s.slice(0, -1);
  return `${s}…`;
}

/** Rectangle dont seuls les coins du haut sont arrondis. (x, y) = coin bas gauche. */
function cheminHaut(x: number, y: number, w: number, h: number, r: number): string {
  return [
    `${x} ${y} m`,
    `${x + w} ${y} l`,
    `${x + w} ${y + h - r} l`,
    `${x + w - r} ${y + h - r} ${r} 0 90 arc`,
    `${x + r} ${y + h} l`,
    `${x + r} ${y + h - r} ${r} 90 180 arc`,
    'h',
  ].join('\n');
}

function cheminArrondi(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2);
  return [
    `${x + rr} ${y} m`,
    `${x + w - rr} ${y} l`,
    `${x + w - rr} ${y + rr} ${rr} 270 360 arc`,
    `${x + w} ${y + h - rr} l`,
    `${x + w - rr} ${y + h - rr} ${rr} 0 90 arc`,
    `${x + rr} ${y + h} l`,
    `${x + rr} ${y + h - rr} ${rr} 90 180 arc`,
    `${x} ${y + rr} l`,
    `${x + rr} ${y + rr} ${rr} 180 270 arc`,
    'h',
  ].join('\n');
}

export function pdfRecu(r: Recu, role: 'beneficiaire' | 'fournisseur'): Blob {
  const credit = role === 'fournisseur';
  const titre = credit ? 'Transfert reçu' : 'Transfert effectué';
  const sous = credit ? 'Merci ! Les fonds sont sur votre compte.' : 'Merci ! Le paiement est confirmé.';
  const montant = credit ? `+${r.montant}` : r.montant;
  const date = r.lignes[2]?.[1] ?? '';
  const detail = r.lignes[3]?.[1] || 'Confirmé';
  const code = r.hash || r.numero;
  const bas: [string, string, boolean][] = [
    [r.lignes[0]?.[0] ?? 'Dossier', r.lignes[0]?.[1] ?? '', false],
    [r.lignes[1]?.[0] ?? '', r.lignes[1]?.[1] || '—', false],
    ['Montant', montant, true],
  ];

  const PAGE = '0.906 0.933 0.973';
  const ENCRE = '0.067 0.094 0.153';
  const GRIS = '0.545 0.576 0.655';
  const VALEUR = '0.122 0.161 0.216';
  const ORANGE = '0.976 0.443 0.086';
  const VIOLET = '0.427 0.157 0.851';
  const gauche = 98;
  const largeur = 400;
  const droite = gauche + largeur;
  const centre = gauche + largeur / 2;
  const inset = 26;
  const haut = 700;

  let curseur = haut - 36;
  const yMarque = curseur;
  curseur -= 54;
  const ySceau = curseur;
  curseur -= 58;
  const yTitre = curseur;
  curseur -= 20;
  const ySous = curseur;
  curseur -= 36;
  const yNum = curseur;
  curseur -= 22;
  const yDate = curseur;
  curseur -= 26;
  const yCoupe = curseur;
  curseur -= 30;
  const yLignes = [curseur, curseur - 22, curseur - 44];
  curseur -= 44 + 18;
  const boiteH = 52;
  const yBoite = curseur - boiteH;
  curseur = yBoite - 22;
  const hBarres = 54;
  const yBarres = curseur - hBarres;
  const yChiffres = yBarres - 16;
  const yNote = yChiffres - 26;
  const yFichier = yNote - 13;
  const basCarte = yFichier - 28;

  const L: string[] = [];
  const remplir = (rvb: string, chemin: string) => L.push(`${rvb} rg\n${chemin}\nf`);
  const disque = (rvb: string, cx: number, cy: number, r: number) => {
    const k = 0.5522847498 * r;
    L.push(
      `${rvb} rg`,
      `${cx + r} ${cy} m`,
      `${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} c`,
      `${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} c`,
      `${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} c`,
      `${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} c`,
      'f',
    );
  };
  const texte = (x: number, y: number, taille: number, t: string, gras = false, align: 'left' | 'center' | 'right' = 'left') => {
    let xx = x;
    const w = largeurTexte(t, taille, gras);
    if (align === 'center') xx = x - w / 2;
    if (align === 'right') xx = x - w;
    L.push(`BT /${gras ? 'F2' : 'F1'} ${taille} Tf ${xx.toFixed(2)} ${y.toFixed(2)} Td (${lit(t)}) Tj ET`);
  };

  remplir(PAGE, '0 0 595 842 re');
  remplir('1 1 1', cheminHaut(gauche, basCarte, largeur, haut - basCarte, 22));

  L.push(`${VIOLET} rg`);
  texte(centre, yMarque, 11, 'TrustFund', true, 'center');

  disque('0.831 0.961 0.886', centre, ySceau, 30);
  disque('0.204 0.780 0.349', centre, ySceau, 17);
  L.push(`q 1 1 1 RG 2.4 w 1 J 1 j ${centre - 8} ${ySceau - 1} m ${centre - 3} ${ySceau - 6} l ${centre + 8} ${ySceau + 5} l S Q`);

  L.push(`${ENCRE} rg`);
  texte(centre, yTitre, 18, titre, true, 'center');
  L.push(`${GRIS} rg`);
  texte(centre, ySous, 11, sous, false, 'center');

  const ligne = (y: number, label: string, valeur: string, accent: 'montant' | 'credit' | 'texte' = 'texte') => {
    L.push(`${GRIS} rg`);
    texte(gauche + inset, y, 11, label);
    const gras = accent !== 'texte';
    const taille = gras ? 13 : 11;
    const affiche = tronquer(valeur, taille, gras, 210);
    L.push(`${accent === 'credit' ? ORANGE : accent === 'montant' ? ENCRE : VALEUR} rg`);
    texte(droite - inset, y, taille, affiche, gras, 'right');
  };
  ligne(yNum, 'N° de reçu', r.numero);
  ligne(yDate, 'Date et heure', date);

  disque(PAGE, gauche, yCoupe, 13);
  disque(PAGE, droite, yCoupe, 13);
  L.push(`q 0.835 0.859 0.902 RG 1.3 w [3 3] 0 d ${gauche + 22} ${yCoupe} m ${droite - 22} ${yCoupe} l S Q`);

  bas.forEach(([label, valeur], i) => {
    const accent = i === 2 ? (credit ? 'credit' : 'montant') : 'texte';
    ligne(yLignes[i], label, valeur, accent);
  });

  remplir('0.953 0.961 0.973', cheminArrondi(gauche + inset, yBoite, largeur - inset * 2, boiteH, 12));
  L.push(`${GRIS} rg`);
  texte(gauche + inset + 14, yBoite + 32, 9, 'Moyen de paiement');
  remplir(VIOLET, cheminArrondi(gauche + inset + 14, yBoite + 10, 28, 14, 3));
  L.push('1 1 1 rg');
  texte(gauche + inset + 28, yBoite + 13.5, 7, 'SOL', true, 'center');
  L.push(`${ENCRE} rg`);
  texte(gauche + inset + 48, yBoite + 13, 11, 'Solana', true);
  L.push(`${VALEUR} rg`);
  texte(gauche + inset + 48 + largeurTexte('Solana', 11, true) + 8, yBoite + 13, 11, tronquer(detail, 11, false, 160));

  const barres = motifsPdf(code);
  const total = barres.reduce((s, b) => s + b.largeur, 0);
  const unite = Math.min(2.2, (largeur - inset * 2 - 24) / total);
  let bx = centre - (total * unite) / 2;
  for (const b of barres) {
    const w = b.largeur * unite;
    if (b.noir) L.push(`${ENCRE} rg ${bx.toFixed(2)} ${yBarres.toFixed(2)} ${Math.max(w, 0.6).toFixed(2)} ${hBarres} re f`);
    bx += w;
  }
  L.push(`${GRIS} rg`);
  texte(centre, yChiffres, 9, chiffresPdf(code), false, 'center');
  texte(centre, yNote, 8, 'Montants en FCFA. Aucune donnée personnelle n’est inscrite sur la blockchain.', false, 'center');
  texte(centre, yFichier, 8, 'Document généré par TrustFund', false, 'center');

  const nDents = 18;
  const pas = largeur / nDents;
  for (let i = 0; i <= nDents; i++) disque(PAGE, gauche + i * pas, basCarte, pas / 2);

  const contenu = L.join('\n');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${contenu.length} >>\nstream\n${contenu}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const pos: number[] = [];
  objs.forEach((o, i) => {
    pos.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${pos.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

export function telechargerRecu(r: Recu, role: 'beneficiaire' | 'fournisseur'): void {
  const url = URL.createObjectURL(pdfRecu(r, role));
  const a = document.createElement('a');
  a.href = url;
  a.download = r.fichier;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Partage natif du PDF quand le téléphone le permet, sinon téléchargement. */
export async function partagerRecu(r: Recu, role: 'beneficiaire' | 'fournisseur'): Promise<void> {
  const fichier = new File([pdfRecu(r, role)], r.fichier, { type: 'application/pdf' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [fichier] })) {
    try {
      await nav.share({ files: [fichier], title: r.numero });
      return;
    } catch {
      return;
    }
  }
  telechargerRecu(r, role);
}
