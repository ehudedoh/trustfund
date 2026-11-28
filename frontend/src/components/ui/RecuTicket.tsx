/** Reçu en forme de ticket (transfert) : succès, perforation, code-barres. */

export interface LigneRecu {
  label: string;
  valeur: string;
  /** montant payé (noir) ou crédit reçu (orange) */
  accent?: 'montant' | 'credit';
}

export interface RecuTicketProps {
  titre: string;
  sousTitre: string;
  numero: string;
  date: string;
  lignes: LigneRecu[];
  moyen: { libelle: string; detail: string };
  code: string;
}

function motifs(valeur: string): { largeur: number; noir: boolean }[] {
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

function chiffresLisibles(valeur: string): string {
  let h = 0;
  for (const ch of valeur) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const base = `${valeur.replace(/\D/g, '')}${h}`.padEnd(13, '0').slice(0, 13);
  return `${base.slice(0, 1)}   ${base.slice(1, 8)}   ${base.slice(8)}`;
}

function CodeBarres({ valeur }: { valeur: string }) {
  const barres = motifs(valeur);
  return (
    <div className="tf-recu-code" aria-hidden>
      <div className="tf-recu-barres">
        {barres.map((b, i) => (
          <span key={i} className={b.noir ? 'tf-recu-trait' : 'tf-recu-blanc'} style={{ width: b.largeur }} />
        ))}
      </div>
      <p className="tf-recu-chiffres">{chiffresLisibles(valeur)}</p>
    </div>
  );
}

export function RecuTicket({ titre, sousTitre, numero, date, lignes, moyen, code }: RecuTicketProps) {
  return (
    <article className="tf-recu-ticket">
      <div className="tf-recu-haut">
        <div className="tf-recu-sceau" aria-hidden>
          <span className="tf-recu-sceau-coeur">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5l4.2 4.2L19 7.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
        <h1 className="tf-recu-titre">{titre}</h1>
        <p className="tf-recu-sous">{sousTitre}</p>
        <dl className="tf-recu-lignes">
          <div>
            <dt>N° de reçu</dt>
            <dd>{numero}</dd>
          </div>
          <div>
            <dt>Date et heure</dt>
            <dd>{date}</dd>
          </div>
        </dl>
      </div>
      <div className="tf-recu-coupe" aria-hidden>
        <span className="tf-recu-encoche tf-recu-encoche-g" />
        <span className="tf-recu-tirets" />
        <span className="tf-recu-encoche tf-recu-encoche-d" />
      </div>
      <div className="tf-recu-bas">
        <dl className="tf-recu-lignes">
          {lignes.map((l) => (
            <div key={l.label}>
              <dt>{l.label}</dt>
              <dd className={l.accent ? `tf-recu-${l.accent}` : undefined}>{l.valeur}</dd>
            </div>
          ))}
        </dl>
        <div className="tf-recu-moyen">
          <p>Moyen de paiement</p>
          <div>
            <span className="tf-recu-badge">SOL</span>
            <strong>{moyen.libelle}</strong>
            <span>{moyen.detail}</span>
          </div>
        </div>
        <CodeBarres valeur={code} />
      </div>
      <div className="tf-recu-dents" aria-hidden />
    </article>
  );
}
