import { useEffect, useId, useState } from 'react';
import imgPinLoc from '../../assets/figma/pwa-v2-ic-pin-8287c7de.svg';
import type { PreuveLivraison, SuiviLivraison } from '../../services/vues';
import { etaLiveLome } from '../../services/vues';
import { PhotoProfil } from './PhotoProfil';

function pointBezier(t: number, p0: number, p1: number, p2: number, p3: number) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

/** Colis courant sur le tracé en pointillés (haut de carte → pin d’arrivée). */
function pointSurTrajet(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  if (t <= 0.5) {
    const u = t / 0.5;
    return { x: pointBezier(u, 58, 120, 150, 176), y: pointBezier(u, 78, 70, 110, 118) };
  }
  const u = (t - 0.5) / 0.5;
  return { x: pointBezier(u, 176, 202, 250, 300), y: pointBezier(u, 118, 126, 150, 128) };
}

function IllustrationColis() {
  return (
    <svg width="148" height="120" viewBox="0 0 148 120" fill="none" aria-hidden>
      <ellipse cx="74" cy="100" rx="34" ry="7" fill="#EDE7FB" />
      <path d="M22 88c18-20 34-6 48 4s28 12 56-12" stroke="#C4B5FD" strokeWidth="2.2" strokeDasharray="1 7" strokeLinecap="round" />
      <circle cx="26" cy="86" r="4" fill="#A78BFA" />
      <path d="M74 86c0 0 20-22 20-36a20 20 0 1 0-40 0c0 14 20 36 20 36Z" fill="#6D28D9" />
      <circle cx="74" cy="50" r="7" fill="white" />
    </svg>
  );
}

/** Carte quand aucun colis n’est en cours — écran « suivre votre colis ». */
export function CarteColisVide({ onDemander }: { onDemander: () => void }) {
  return (
    <div className="flex w-full flex-col items-center rounded-[28px] bg-[var(--color\/surface,white)] px-[20px] py-[28px] text-center shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]" data-name="Suivre le colis">
      <IllustrationColis />
      <p className="mt-[4px] font-logo text-[22px] font-bold leading-[1.2] text-[color:var(--color\/text,#111827)]">
        Suivez votre colis
      </p>
      <p className="mt-[6px] max-w-[260px] text-[13px] leading-[1.45] text-[color:var(--color\/text-muted,#4b5563)]">
        Indiquez le code de suivi pour voir le trajet en direct à Lomé.
      </p>
      <button
        type="button"
        onClick={onDemander}
        className="mt-[16px] flex h-[48px] w-full items-center justify-center rounded-full bg-[var(--role\/primary,#6d28d9)] text-[14px] font-semibold text-white shadow-[0px_4px_10px_0px_rgba(109,40,217,0.2)]"
      >
        Nouvelle demande
      </button>
    </div>
  );
}

function IconPhone({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.35 1.9.66 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.31 1.84.53 2.8.66A2 2 0 0 1 22 16.92Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconMessage() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconColis() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 3 21 8v8l-9 5-9-5V8l9-5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 13 21 8M12 13v9M12 13 3 8" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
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

/** Carte Lomé claire, rues, trajet en pointillés, pin d’arrivée. */
function CarteTrajet({ phase, progressLive, filtreId }: { phase: SuiviLivraison['phase']; progressLive: number; filtreId: string }) {
  const progress =
    phase === 'preparation' ? 0.12
    : phase === 'en_route' ? progressLive
    : phase === 'a_constater' ? 0.92
    : 1;
  const { x, y } = pointSurTrajet(progress);

  return (
    <svg viewBox="0 0 360 210" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <filter id={filtreId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodColor="#1C1917" floodOpacity="0.25" />
        </filter>
      </defs>
      <rect width="360" height="210" fill="#E8E2D6" />
      <rect x="12" y="18" width="48" height="34" rx="6" fill="#DDD4C6" />
      <rect x="78" y="14" width="64" height="28" rx="6" fill="#E4DCCE" />
      <rect x="168" y="20" width="40" height="36" rx="6" fill="#D3C9B8" />
      <rect x="228" y="16" width="70" height="26" rx="6" fill="#E4DCCE" />
      <rect x="18" y="118" width="56" height="30" rx="6" fill="#E4DCCE" />
      <rect x="196" y="124" width="62" height="28" rx="6" fill="#DDD4C6" />
      <rect x="286" y="108" width="58" height="34" rx="6" fill="#D3C9B8" />
      <path d="M0 72 H360 M0 148 H360" stroke="#F7F4EE" strokeWidth="16" />
      <path d="M92 0 V210 M188 0 V210 M278 0 V210" stroke="#F7F4EE" strokeWidth="14" />
      <path d="M0 72 H360 M0 148 H360" stroke="#CDBFA8" strokeWidth="1" strokeDasharray="3 8" />
      <text x="14" y="66" fill="#8A7E6E" fontSize="8" fontFamily="system-ui,sans-serif">Bd du 13 Janvier</text>
      <text x="198" y="144" fill="#8A7E6E" fontSize="8" fontFamily="system-ui,sans-serif">Route de Kpalimé</text>
      <text x="104" y="108" fill="#8A7E6E" fontSize="8" fontFamily="system-ui,sans-serif">Tokoin</text>
      <path
        d="M58 78 C 120 70, 150 110, 176 118 S 250 150, 300 128"
        fill="none"
        stroke="#C4A484"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1.5 8"
      />
      <g filter={`url(#${filtreId})`}>
        <circle cx="58" cy="78" r="6" fill="#111827" />
        <circle cx="58" cy="78" r="2.4" fill="white" />
      </g>
      <g transform={`translate(${x} ${y})`} filter={`url(#${filtreId})`}>
        {phase === 'en_route' && (
          <circle r="16" fill="#111827" opacity="0.12">
            <animate attributeName="r" values="10;18;10" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.2;0.04;0.2" dur="1.8s" repeatCount="indefinite" />
          </circle>
        )}
        <circle r="11" fill="#111827" />
        <circle r="4" fill="white" />
      </g>
      <image href={imgPinLoc} x="290" y="104" width="22" height="22" />
    </svg>
  );
}

const STATUT: Record<SuiviLivraison['phase'], string> = {
  preparation: 'Planifiée',
  en_route: 'En transit',
  a_constater: 'À confirmer',
  livree: 'Livré',
};

type Props = {
  suivi: SuiviLivraison;
  onSuivre: () => void;
  onConstater: () => void;
  onAppeler?: () => void;
  onSms?: () => void;
  onPreuve?: (cle: PreuveLivraison) => void;
  labelSuivre?: string;
};

/** Suivi livraison : carte, expéditeur / destinataire, livreur. */
export function WidgetLivraison({ suivi, onSuivre, onConstater, onAppeler, onSms, onPreuve, labelSuivre = 'Suivre en direct' }: Props) {
  const filtreId = `ombre-colis-${useId().replace(/:/g, '')}`;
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
    <div className="w-full min-w-0 overflow-hidden rounded-[28px] bg-[var(--color\/surface,white)] shadow-[0px_8px_24px_0px_rgba(28,25,23,0.08)]" data-name="Widget livraison">
      <div className="relative h-[210px] w-full">
        <CarteTrajet phase={suivi.phase} progressLive={progressLive} filtreId={filtreId} />
        <div className="absolute left-[12px] top-[12px] flex max-w-[70%] items-center gap-[8px] rounded-full bg-white py-[4px] pl-[4px] pr-[12px] shadow-[0px_6px_16px_rgba(28,25,23,0.12)]">
          <span className="relative flex size-[28px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5F5F4] text-[10px] font-semibold text-[#111827]">
            <PhotoProfil photoId={suivi.partenaire.photoId} />
            {!suivi.partenaire.photoId && suivi.partenaire.ini}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12px] font-semibold leading-none text-[#111827]">#{suivi.dossierId}</span>
            <span className="mt-[2px] block truncate text-[10px] text-[#78716C]">{STATUT[suivi.phase]}</span>
          </span>
        </div>
        {suivi.enDirect && (
          <div className="absolute right-[12px] top-[12px] rounded-full bg-[#111827] px-[10px] py-[6px] text-[12px] font-bold tabular-nums text-white shadow-sm">
            {live.minutes} min
          </div>
        )}
      </div>

      <div className="relative z-[1] -mt-[28px] flex flex-col gap-[12px] px-[12px] pb-[14px]">
        <div className="rounded-[22px] bg-white p-[12px] shadow-[0px_10px_28px_rgba(28,25,23,0.10)]">
          <div className="flex items-center gap-[10px] py-[4px]">
            <span className="relative flex size-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5F5F4] text-[12px] font-semibold text-[#111827]">
              <PhotoProfil photoId={suivi.partenaire.photoId} />
              {!suivi.partenaire.photoId && suivi.partenaire.ini}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold text-[#111827]">{suivi.partenaire.nom}</span>
              <span className="block text-[12px] text-[#78716C]">Expéditeur</span>
            </span>
            <span className="max-w-[38%] truncate text-right text-[12px] font-medium text-[#111827]">{departCourt}</span>
          </div>
          <div className="my-[4px] h-px bg-[#F5F5F4]" />
          <div className="flex items-center gap-[10px] py-[4px]">
            <span className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-[#F5F5F4] text-[#111827]">
              <IconColis />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold text-[#111827]">{suivi.objet}</span>
              <span className="block text-[12px] text-[#78716C]">Destinataire · {arriveeCourt}</span>
            </span>
            {suivi.partenaire.telephone && onAppeler && (
              <button
                type="button"
                onClick={onAppeler}
                className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-[#F5F5F4] text-[#111827]"
                aria-label="Appeler"
              >
                <IconPhone size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-[10px] rounded-full bg-[#F6F4F1] py-[6px] pl-[6px] pr-[8px]" data-name="Contact livreur">
          <span className="relative flex size-[44px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[12px] font-semibold text-[#111827]">
            <PhotoProfil photoId={suivi.partenaire.photoId} />
            {!suivi.partenaire.photoId && suivi.partenaire.ini}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold text-[#111827]">{suivi.partenaire.nom}</span>
            <span className="block text-[12px] text-[#78716C]">Livreur · Lomé</span>
          </span>
          {suivi.partenaire.telephone && onAppeler && (
            <button
              type="button"
              onClick={onAppeler}
              className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-[#111827] text-white"
              aria-label="Appeler le livreur"
            >
              <IconPhone />
            </button>
          )}
          {suivi.partenaire.telephone && onSms && (
            <button
              type="button"
              onClick={onSms}
              className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-[var(--role\/primary,#6d28d9)] text-white"
              aria-label="SMS au livreur"
            >
              <IconMessage />
            </button>
          )}
        </div>

        <div className="px-[4px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#78716C]">Arrivée · Lomé</p>
          <p className="mt-[2px] font-logo text-[18px] font-bold leading-[1.2] text-[#111827]">{live.eta}</p>
          <p className="mt-[2px] truncate text-[12px] text-[#78716C]">{suivi.montant} · {live.etaDetail}</p>
        </div>

        <div className="flex items-center justify-between gap-[4px] px-[2px]">
          {suivi.etapes.map((e, i) => (
            <div key={e.cle} className="flex min-w-0 flex-1 flex-col items-center gap-[6px]">
              <div className="flex w-full items-center">
                {i > 0 && (
                  <div className={`h-[2px] flex-1 rounded ${e.fait || e.courant ? 'bg-[#111827]' : 'bg-[#E7E5E4]'}`} />
                )}
                <div
                  className={`size-[10px] shrink-0 rounded-full ${
                    e.courant
                      ? 'bg-[#111827] ring-4 ring-[#F5F5F4]'
                      : e.fait
                        ? 'bg-[#111827]'
                        : 'bg-[#E7E5E4]'
                  }`}
                />
                {i < suivi.etapes.length - 1 && (
                  <div className={`h-[2px] flex-1 rounded ${e.fait ? 'bg-[#111827]' : 'bg-[#E7E5E4]'}`} />
                )}
              </div>
              <span className={`w-full truncate text-center text-[10px] font-medium ${e.courant ? 'text-[#111827]' : 'text-[#78716C]'}`}>
                {e.label}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-[6px]">
          {suivi.preuves.map((p) => (
            <button
              key={p.cle}
              type="button"
              onClick={() => onPreuve?.(p.cle)}
              disabled={!onPreuve}
              className={`relative flex min-w-0 flex-col items-center gap-[4px] rounded-[14px] px-[4px] py-[8px] transition-transform active:scale-[0.97] ${
                p.fait ? 'bg-[#F5F5F4] text-[#111827]' : 'bg-[#FAFAF9] text-[#A8A29E]'
              } ${onPreuve ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {p.cle === 'recu' && (
                <span className="absolute -right-[2px] -top-[2px] flex size-[16px] items-center justify-center rounded-full bg-white text-[9px] font-semibold text-[var(--role\/primary,#6d28d9)] shadow-sm ring-2 ring-white">
                  1
                </span>
              )}
              <IconPreuve cle={p.cle} />
              <span className="w-full truncate text-center text-[10px] font-semibold">{p.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={cta.action}
          className="flex h-[48px] w-full items-center justify-center rounded-full bg-[#111827] text-[14px] font-semibold text-white"
        >
          {cta.label}
        </button>
        {suivi.phase === 'a_constater' && (
          <button
            type="button"
            onClick={onSuivre}
            className="flex h-[44px] w-full items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[14px] font-medium text-[#111827]"
          >
            Voir le dossier
          </button>
        )}
      </div>
    </div>
  );
}
