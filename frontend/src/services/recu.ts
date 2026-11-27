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

// ---------- PDF minimal (Helvetica, WinAnsi) ----------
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

export function pdfRecu(r: Recu, role: 'beneficiaire' | 'fournisseur'): Blob {
  const L: string[] = [];
  const txt = (x: number, y: number, size: number, t: string, gras = false) => L.push(`BT /${gras ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${lit(t)}) Tj ET`);
  L.push('0.427 0.157 0.851 rg 0 782 595 60 re f'); // bandeau violet
  L.push('1 1 1 rg');
  txt(48, 806, 20, 'TrustFund', true);
  L.push('0.067 0.094 0.153 rg');
  txt(48, 740, 18, role === 'beneficiaire' ? 'Reçu de paiement' : 'Reçu des fonds reçus', true);
  txt(48, 716, 11, `Reçu N° ${r.numero}`);
  txt(48, 690, 14, r.titre, true);
  L.push('0.427 0.157 0.851 rg');
  txt(48, 652, 28, r.montant, true);
  L.push('0.067 0.094 0.153 rg');
  let y = 610;
  for (const [k, v] of [...r.lignes.slice(0, 3), ['Tranche', String(r.tranche.index)] as [string, string], ['Référence Solana', r.hash]]) {
    txt(48, y, 11, k);
    txt(200, y, 11, v, true);
    y -= 24;
  }
  L.push('0.294 0.333 0.388 rg');
  txt(48, y - 16, 9, 'Montants en FCFA. Aucune donnée personnelle n’est inscrite sur la blockchain.');
  txt(48, y - 30, 9, `Document généré automatiquement par l’application TrustFund · ${r.fichier}`);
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
