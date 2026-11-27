/** Montant FCFA avec espaces insécables fines. */
export function formatFcfa(montant: number, signe = false): string {
  const abs = Math.abs(Math.round(montant));
  const corps = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const texte = `${corps} FCFA`;
  if (!signe) return texte;
  if (montant > 0) return `+${texte}`;
  if (montant < 0) return `-${texte}`;
  return texte;
}

export function formatDateFr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const mois = [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.',
  ];
  return `${d.getDate()} ${mois[d.getMonth()]} ${d.getFullYear()}`;
}

/** Normalise un téléphone Togo → +228XXXXXXXX */
export function normaliserTel(brut: string): string | null {
  const chiffres = brut.replace(/\D/g, '');
  let local = chiffres;
  if (local.startsWith('228') && local.length === 11) local = local.slice(3);
  if (local.length !== 8) return null;
  return `+228${local}`;
}

/** Affichage groupé +228 90 24 61 18 */
export function afficherTel(tel: string): string {
  const n = normaliserTel(tel) ?? tel;
  const m = n.match(/^\+228(\d{2})(\d{2})(\d{2})(\d{2})$/);
  if (!m) return n;
  return `+228 ${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
}

export function initiales(prenom: string, nom: string): string {
  const a = prenom.trim()[0] ?? '';
  const b = nom.trim()[0] ?? '';
  return `${a}${b}`.toUpperCase() || '?';
}

export function decouperNomComplet(nomComplet: string): { prenom: string; nom: string } {
  const parts = nomComplet.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { prenom: '', nom: '' };
  if (parts.length === 1) return { prenom: parts[0], nom: '' };
  return { prenom: parts[0], nom: parts.slice(1).join(' ') };
}

/** Référence Solana aléatoire base58, affichée xxxx…xxxx */
export function genererRefSolana(): string {
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let s = '';
  const bytes = crypto.getRandomValues(new Uint8Array(44));
  for (const b of bytes) s += alphabet[b % alphabet.length];
  return s;
}

export function raccourcirHash(hash: string): string {
  if (hash.length < 10) return hash;
  return `${hash.slice(0, 4)}…${hash.slice(-4)}`;
}

export function nouvelId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

/** Champ montant FCFA : on ne garde que les chiffres, affichés « 1 250 000 FCFA ». */
export function montantAffiche(chiffres: string): string {
  return chiffres ? `${chiffres.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA` : '';
}
export function montantSaisi(avant: string, texte: string): string {
  const c = texte.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12);
  // effacement du suffixe « FCFA » : on retire le dernier chiffre
  if (c === avant && texte.length < montantAffiche(avant).length) return avant.slice(0, -1);
  return c;
}
