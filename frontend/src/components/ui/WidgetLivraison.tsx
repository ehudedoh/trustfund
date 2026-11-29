import { useEffect, useState } from 'react';
import type { PreuveLivraison, SuiviLivraison } from '../../services/vues';
import { etaLiveLome } from '../../services/vues';
import { PhotoProfil } from './PhotoProfil';

/** Cube isométrique — pastille colis de la carte livraison. */
function LogoColis({ clair = false }: { clair?: boolean }) {
  const dessus = clair ? '#FFFFFF' : '#F3F4F6';
  const gauche = clair ? '#D1D5DB' : '#4B5563';
  const droite = clair ? '#E5E7EB' : '#9CA3AF';
  return (
    <g>
      <path d="M0 -6.4 L6.4 -2.8 L0 0.8 L-6.4 -2.8 Z" fill={dessus} />
      <path d="M-6.4 -2.8 L0 0.8 L0 7.4 L-6.4 3.8 Z" fill={gauche} />
      <path d="M6.4 -2.8 L0 0.8 L0 7.4 L6.4 3.8 Z" fill={droite} />
    </g>
  );
}

function PastilleColis({ x, y, actif = false }: { x: number; y: number; actif?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} filter="url(#ombre-colis)">
      <circle r={actif ? 15 : 13} fill={actif ? '#111827' : '#FFFFFF'} />
      <LogoColis clair={actif} />
    </g>
  );
}

function pointBezier(t: number, p0: number, p1: number, p2: number, p3: number) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

/** Position du colis actif sur le tracé vert. */
function pointSurTrajet(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  if (t <= 0.5) {
    const u = t / 0.5;
    return { x: pointBezier(u, 46, 88, 108, 150), y: pointBezier(u, 150, 150, 108, 90) };
  }
  const u = (t - 0.5) / 0.5;
  return { x: pointBezier(u, 150, 192, 214, 274), y: pointBezier(u, 90, 72, 52, 48) };
}

/** Carte stylisée Lomé — axes, dépôt Tokoin, pastilles colis, trajet. */
function CarteTrajet({ phase, progressLive }: { phase: SuiviLivraison['phase']; progressLive: number }) {
  const progress =
    phase === 'preparation' ? 0.12
    : phase === 'en_route' ? progressLive
    : phase === 'a_constater' ? 0.92
    : 1;
  const { x, y } = pointSurTrajet(progress);

  return (
    <svg viewBox="0 0 320 188" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <filter id="ombre-colis" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.4" floodColor="#111827" floodOpacity="0.18" />
        </filter>
      </defs>
      <rect width="320" height="188" fill="#EDE7FB" />
      <rect x="8" y="14" width="52" height="36" rx="4" fill="#E0D4F7" />
      <rect x="72" y="16" width="70" height="28" rx="4" fill="#E0D4F7" />
      <rect x="156" y="12" width="48" height="40" rx="4" fill="#D4C4F0" />
      <rect x="216" y="18" width="90" height="24" rx="4" fill="#E0D4F7" />
      <rect x="18" y="92" width="64" height="32" rx="4" fill="#E0D4F7" />
      <rect x="110" y="100" width="46" height="40" rx="4" fill="#D4C4F0" />
      <rect x="188" y="92" width="72" height="30" rx="4" fill="#E0D4F7" />
      <rect x="248" y="132" width="58" height="36" rx="4" fill="#D4C4F0" />
      <path d="M0 68 H320 M0 142 H320" stroke="#F5F3FF" strokeWidth="14" />
      <path d="M58 0 V188 M148 0 V188 M248 0 V188" stroke="#F5F3FF" strokeWidth="12" />
      <path d="M0 68 H320 M0 142 H320" stroke="#C4B5FD" strokeWidth="1" strokeDasharray="4 7" />
      <text x="14" y="64" fill="#7C6F9B" fontSize="7" fontFamily="system-ui,sans-serif">Bd du 13 Janvier</text>
      <text x="168" y="138" fill="#7C6F9B" fontSize="7" fontFamily="system-ui,sans-serif">Route de Kpalimé</text>
      <path
        d="M46 150 C 88 150, 108 108, 150 90 S 214 52, 274 48"
        fill="none"
        stroke="#22C55E"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <PastilleColis x={52} y={34} />
      <PastilleColis x={124} y={30} />
      <PastilleColis x={214} y={40} />
      <PastilleColis x={286} y={78} />
      <PastilleColis x={78} y={118} />
      <g transform={`translate(${x} ${y})`}>
        {phase === 'en_route' && (
          <circle r="22" fill="#22C55E" opacity="0.22">
            <animate attributeName="r" values="14;24;14" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.28;0.05;0.28" dur="1.8s" repeatCount="indefinite" />
          </circle>
        )}
      </g>
      <PastilleColis x={x} y={y} actif />
    </svg>
  );
}

function IconTourner() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M14 5l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 11H9a5 5 0 0 0-5 5v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function IconPreuve({ cle }: { cle: PreuveLivraison }) {
  if (cle === 'photo') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1-1.6A1.5 1.5 0 0 1 10 3.6h4a1.5 1.5 0 0 1 1.3.8l1 1.6h1.2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-8Z" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="12" cy="12.2" r="3" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    );
  }
  if (cle === 'position') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="12" cy="11" r="2" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    );
  }
  if (cle === 'heure') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 8v4.2l2.6 1.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 3.5h7l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M14 3.8V9h5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8.5 14.2 11 16.5 15.8 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Props = {
  suivi: SuiviLivraison;
  onSuivre: () => void;
  onConstater: () => void;
  onAppeler?: () => void;
  onSms?: () => void;
  /** Clic sur une pastille de preuve (photo → B-36, reçu → B-42…). */
  onPreuve?: (cle: PreuveLivraison) => void;
  /** Libellé du bouton tant que la livraison n’est pas à confirmer. */
  labelSuivre?: string;
};

const STATUT: Record<SuiviLivraison['phase'], string> = {
  preparation: 'Planifiée',
  en_route: 'En direct',
  a_constater: 'À confirmer',
  livree: 'Livré',
};

/** Suivi livraison Lomé : carte, ETA live (GMT), parcours, preuve. */
export function WidgetLivraison({ suivi, onSuivre, onConstater, onAppeler, onSms, onPreuve, labelSuivre = 'Suivre en direct' }: Props) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!suivi.enDirect) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 15_000);
    return () => window.clearInterval(id);
  }, [suivi.enDirect, suivi.dossierId]);

  const live = etaLiveLome(suivi.minutesBase, suivi.ancreEta, suivi.phase);
  void tick;
  const progressLive = Math.min(0.82, 0.28 + ((suivi.minutesBase - live.minutes) / Math.max(1, suivi.minutesBase)) * 0.54);

  const cta =
    suivi.phase === 'a_constater' ? { label: 'Confirmer la réception', action: onConstater }
    : suivi.phase === 'livree' ? { label: 'Voir la preuve', action: onSuivre }
    : { label: labelSuivre, action: onSuivre };

  const departCourt = suivi.depart.replace(/,?\s*Lomé$/i, '');
  const arriveeCourt = suivi.arrivee.replace(/,?\s*Lomé$/i, '');

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-[28px] bg-[var(--color\/surface,white)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]" data-name="Widget livraison">
      <div className="relative h-[188px] w-full overflow-hidden">
        <CarteTrajet phase={suivi.phase} progressLive={progressLive} />
        {suivi.enDirect ? (
          <div className="absolute left-[10px] top-[10px] flex max-w-[58%] items-center gap-[8px] rounded-[16px] bg-[#22C55E] py-[6px] pl-[6px] pr-[12px] text-white shadow-[0px_6px_16px_rgba(22,163,74,0.35)]">
            <span className="flex size-[32px] shrink-0 items-center justify-center rounded-[10px] bg-white/20">
              <IconTourner />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-bold leading-none tabular-nums">{live.minutes} min</span>
              <span className="mt-[2px] block truncate text-[11px] font-medium leading-tight text-white/90">
                Vers {suivi.quartier}
              </span>
            </span>
          </div>
        ) : (
          <div className="absolute left-[12px] top-[12px] inline-flex max-w-[46%] items-center gap-[6px] rounded-full bg-white/95 px-[10px] py-[5px] text-[11px] font-semibold text-[var(--role\/primary,#6d28d9)] shadow-sm">
            <span className="truncate">{STATUT[suivi.phase]}</span>
          </div>
        )}
        <div className="absolute right-[12px] top-[12px] max-w-[42%] truncate rounded-full bg-white/95 px-[10px] py-[5px] text-[11px] font-semibold text-[color:var(--color\/text,#111827)] shadow-sm">
          {suivi.dossierId}
        </div>
        <div className="absolute bottom-[12px] left-[12px] max-w-[70%] truncate rounded-full bg-[#0F0A1A]/75 px-[10px] py-[5px] text-[11px] font-medium text-white">
          {arriveeCourt} · Lomé
        </div>
        {suivi.enDirect && (
          <div className="absolute bottom-[12px] right-[12px] rounded-full bg-[var(--role\/primary,#6d28d9)] px-[10px] py-[5px] text-[11px] font-bold tabular-nums text-white shadow-sm">
            {live.heure}
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-[14px] p-[14px] sm:p-[16px]">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[color:var(--color\/text-muted,#4b5563)]">
            Heure d’arrivée · Lomé (GMT)
          </p>
          <p className="mt-[2px] font-logo text-[clamp(18px,5vw,22px)] font-bold leading-[1.2] text-[color:var(--color\/text,#111827)]">
            {live.eta}
          </p>
          <p className="mt-[2px] text-[13px] leading-[1.35] text-[color:var(--color\/text-muted,#4b5563)]">
            {live.etaDetail}
          </p>
          <p className="mt-[2px] truncate text-[13px] font-medium text-[color:var(--color\/text,#111827)]">
            {suivi.objet} · {suivi.montant}
          </p>
        </div>

        {/* Trajet local Tokoin → quartier */}
        <div
          className="flex flex-col gap-[10px] rounded-[18px] p-[12px]"
          style={{ background: 'linear-gradient(145deg, #EDE7FB 0%, #F5F0FF 48%, #E8F8EF 100%)' }}
          data-name="Trajet Lomé"
        >
          <div className="flex items-center justify-between gap-[8px]">
            <span className="font-mono text-[12px] font-semibold tracking-[0.04em] text-[color:var(--color\/text-muted,#4b5563)]">
              #{suivi.dossierId}
            </span>
            <span className="inline-flex items-center gap-[5px] rounded-full bg-[#0F0A1A] px-[10px] py-[4px] text-[11px] font-semibold text-white">
              {suivi.enDirect && <span className="size-[6px] animate-pulse rounded-full bg-[#86EFAC]" />}
              {suivi.apercu ? 'Démo Lomé' : STATUT[suivi.phase]}
            </span>
          </div>
          <div className="flex items-center gap-[8px]">
            <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-white text-[var(--role\/primary,#6d28d9)] shadow-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="h-[2px] min-w-[12px] flex-1 overflow-hidden rounded-full bg-white/80">
              <div
                className="h-full rounded-full bg-[var(--role\/primary,#6d28d9)] transition-[width] duration-700"
                style={{ width: `${Math.round(progressLive * 100)}%` }}
              />
            </div>
            <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-[var(--role\/primary,#6d28d9)] text-white shadow-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="12" cy="11" r="2" fill="currentColor" />
              </svg>
            </span>
          </div>
          <div className="flex items-start justify-between gap-[8px]">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[color:var(--color\/text-muted,#4b5563)]">Départ</p>
              <p className="truncate text-[13px] font-semibold text-[color:var(--color\/text,#111827)]">{departCourt}</p>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[color:var(--color\/text-muted,#4b5563)]">Arrivée</p>
              <p className="truncate text-[13px] font-semibold text-[color:var(--color\/text,#111827)]">{arriveeCourt}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-[4px]">
          {suivi.etapes.map((e, i) => (
            <div key={e.cle} className="flex min-w-0 flex-1 flex-col items-center gap-[6px]">
              <div className="flex w-full items-center">
                {i > 0 && (
                  <div className={`h-[2px] flex-1 rounded ${e.fait || e.courant ? 'bg-[var(--role\/primary,#6d28d9)]' : 'bg-[var(--color\/border,#e5e7eb)]'}`} />
                )}
                <div
                  className={`size-[10px] shrink-0 rounded-full ${
                    e.courant
                      ? 'bg-[var(--role\/primary,#6d28d9)] ring-4 ring-[var(--role\/soft,#ede7fb)]'
                      : e.fait
                        ? 'bg-[var(--role\/primary,#6d28d9)]'
                        : 'bg-[var(--color\/border,#e5e7eb)]'
                  }`}
                />
                {i < suivi.etapes.length - 1 && (
                  <div className={`h-[2px] flex-1 rounded ${e.fait ? 'bg-[var(--role\/primary,#6d28d9)]' : 'bg-[var(--color\/border,#e5e7eb)]'}`} />
                )}
              </div>
              <span className={`w-full truncate text-center text-[10px] font-medium ${e.courant ? 'text-[var(--role\/primary,#6d28d9)]' : 'text-[color:var(--color\/text-muted,#4b5563)]'}`}>
                {e.label}
              </span>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-[8px] text-[11px] font-semibold uppercase tracking-[0.08em] text-[color:var(--color\/text-muted,#4b5563)]">
            Preuve de livraison
          </p>
          <div className="grid grid-cols-4 gap-[6px]">
            {suivi.preuves.map((p) => (
              <button
                key={p.cle}
                type="button"
                onClick={() => onPreuve?.(p.cle)}
                disabled={!onPreuve}
                className={`relative flex min-w-0 flex-col items-center gap-[4px] rounded-[14px] px-[4px] py-[8px] transition-transform active:scale-[0.97] ${
                  p.fait
                    ? 'bg-[var(--role\/soft,#ede7fb)] text-[var(--role\/primary,#6d28d9)]'
                    : 'bg-[#F3F4F6] text-[#9CA3AF]'
                } ${onPreuve ? 'cursor-pointer' : 'cursor-default'}`}
              >
                {p.cle === 'recu' && (
                  <span
                    aria-label="Notification : reçu"
                    className="absolute -right-[3px] -top-[3px] z-10 flex size-[16px] items-center justify-center rounded-full bg-white text-[9px] font-semibold leading-none text-[var(--role\/primary,#6d28d9)] shadow-[0_1px_3px_rgba(15,10,26,0.18)] ring-2 ring-[var(--color\/surface,white)]"
                  >
                    1
                  </span>
                )}
                <IconPreuve cle={p.cle} />
                <span className="w-full truncate text-center text-[10px] font-semibold">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-[12px] rounded-[18px] bg-[#0F0A1A] p-[12px]" data-name="Contact livreur">
          <div className="relative flex size-[44px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/15 text-[12px] font-semibold text-white ring-2 ring-white/20">
            <PhotoProfil photoId={suivi.partenaire.photoId} />
            {!suivi.partenaire.photoId && <span>{suivi.partenaire.ini}</span>}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-white">{suivi.partenaire.nom}</p>
            <p className="text-[12px] text-white/65">Livreur · Lomé</p>
          </div>
          {suivi.partenaire.telephone && onSms && (
            <button
              type="button"
              onClick={onSms}
              className="flex size-[42px] items-center justify-center rounded-full bg-white text-[var(--role\/primary,#6d28d9)] shadow-sm transition-transform active:scale-95"
              aria-label="SMS au livreur"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          {suivi.partenaire.telephone && onAppeler && (
            <button
              type="button"
              onClick={onAppeler}
              className="flex size-[42px] items-center justify-center rounded-full bg-[var(--role\/primary,#6d28d9)] text-white shadow-[0_4px_12px_rgba(109,40,217,0.45)] transition-transform active:scale-95"
              aria-label="Appeler le livreur"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.35 1.9.66 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.31 1.84.53 2.8.66A2 2 0 0 1 22 16.92Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-[8px]">
          <button
            type="button"
            onClick={cta.action}
            className="flex h-[48px] w-full items-center justify-center rounded-[999px] bg-[var(--role\/primary,#6d28d9)] text-[14px] font-semibold text-white shadow-[0px_4px_10px_0px_rgba(109,40,217,0.2)]"
          >
            {cta.label}
          </button>
          {suivi.phase === 'a_constater' && (
            <button
              type="button"
              onClick={onSuivre}
              className="flex h-[44px] w-full items-center justify-center rounded-[999px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[14px] font-medium text-[color:var(--color\/text,#111827)]"
            >
              Voir le dossier
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
