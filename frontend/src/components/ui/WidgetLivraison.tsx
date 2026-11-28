import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import type { SuiviLivraison } from '../../services/vues';
import { distanceMetres, ecouterPosition, lieuVersPoint, lirePosition, vehiculeLivraison } from '../../services/localisation';
import { CarteLive } from './CarteLive';
import { PhotoProfil } from './PhotoProfil';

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

function MotionConfiance({ lieu }: { lieu: string }) {
  const fillId = `tf-confirm-fill-${useId().replace(/:/g, '')}`;
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white px-[24px] text-center">
      <div className="tf-confirm-stage" aria-hidden>
        <svg viewBox="0 0 200 230" fill="none">
          <defs>
            <linearGradient id={fillId} x1="100" y1="64" x2="100" y2="136" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#8AF56E" />
              <stop offset="0.46" stopColor="#43E43F" />
              <stop offset="1" stopColor="#22C93A" />
            </linearGradient>
          </defs>
          <g className="tf-spark" style={{ ['--x' as string]: '-54px', ['--y' as string]: '-58px', ['--rot' as string]: '-42deg', animationDelay: '0.26s' }}>
            <g transform="translate(100 100)">
              <line x1="-11" y1="0" x2="11" y2="0" stroke="#FFD62C" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
          <g className="tf-spark" style={{ ['--x' as string]: '0px', ['--y' as string]: '-68px', ['--rot' as string]: '8deg', animationDelay: '0.3s' }}>
            <g transform="translate(100 100)">
              <polygon points="0,-7 6.6,-2.2 4.1,6.4 -4.1,6.4 -6.6,-2.2" fill="#F65C53" />
            </g>
          </g>
          <g className="tf-spark" style={{ ['--x' as string]: '56px', ['--y' as string]: '-46px', ['--rot' as string]: '34deg', animationDelay: '0.28s' }}>
            <g transform="translate(100 100)">
              <line x1="-11" y1="0" x2="11" y2="0" stroke="#FDA132" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
          <g className="tf-spark" style={{ ['--x' as string]: '-66px', ['--y' as string]: '22px', ['--rot' as string]: '0deg', animationDelay: '0.34s' }}>
            <g transform="translate(100 100)">
              <circle r="5.5" fill="#0D7EFC" />
            </g>
          </g>
          <g className="tf-spark" style={{ ['--x' as string]: '54px', ['--y' as string]: '32px', ['--rot' as string]: '18deg', animationDelay: '0.36s' }}>
            <g transform="translate(100 100)">
              <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.6" stroke="#72DD80" strokeWidth="2.2" />
            </g>
          </g>
          <g className="tf-spark" style={{ ['--x' as string]: '0px', ['--y' as string]: '76px', ['--rot' as string]: '0deg', animationDelay: '0.32s' }}>
            <g transform="translate(100 100)">
              <line x1="0" y1="-14" x2="0" y2="14" stroke="#5958CC" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
          <g className="tf-confirm-badge">
            <circle cx="100" cy="100" r="36" fill={`url(#${fillId})`} />
            <path className="tf-confirm-check" d="M83 102.5 96.2 116 118.5 87" />
          </g>
        </svg>
      </div>
      <p className="tf-merci-texte mt-[8px] font-logo text-[22px] font-bold leading-[1.15] text-[#111827]">
        Merci pour votre confiance
      </p>
      <p className="tf-merci-texte mt-[6px] text-[13px] text-[#78716C]">Livré à {lieu}</p>
    </div>
  );
}

const STATUT: Record<SuiviLivraison['phase'], string> = {
  preparation: 'Préparé',
  en_route: 'En cours',
  a_constater: 'Arrivé',
  livree: 'Livré',
};

const TITRE: Record<SuiviLivraison['phase'], string> = {
  preparation: 'Votre colis est préparé',
  en_route: 'Votre livreur est en route',
  a_constater: 'Votre livreur est arrivé',
  livree: 'Livraison terminée',
};

const SOUS: Record<SuiviLivraison['phase'], string> = {
  preparation: 'Le départ se prépare.',
  en_route: 'Vous serez livré sous peu.',
  a_constater: 'Confirmez la réception.',
  livree: 'Merci pour votre confiance.',
};

function distanceRestante(depart: string, arrivee: string, phase: SuiviLivraison['phase']) {
  if (phase === 'a_constater' || phase === 'livree') return 'Sur place';
  const metres = distanceMetres(lieuVersPoint(depart), lieuVersPoint(arrivee));
  if (metres < 1000) return `${Math.max(1, Math.round(metres))} m`;
  return `${(metres / 1000).toFixed(1).replace('.', ',')} km`;
}

type Props = {
  suivi: SuiviLivraison;
  onSuivre: () => void;
  onConstater: () => void;
  onAppeler?: () => void;
  onSms?: () => void;
  labelSuivre?: string;
};

/** Suivi type course : carte réelle, coursier en mouvement, sans heure estimée. */
export function WidgetLivraison({ suivi, onSuivre, onConstater, onAppeler, onSms, labelSuivre = 'Suivre en direct' }: Props) {
  const personne = useSyncExternalStore(ecouterPosition, lirePosition, lirePosition);
  const vehicule = vehiculeLivraison(suivi.dossierId);
  const [merci, setMerci] = useState(suivi.phase === 'livree');
  const cta =
    suivi.phase === 'a_constater' ? { label: 'Confirmer la réception', action: onConstater }
    : suivi.phase === 'livree' ? { label: 'Voir la preuve', action: onSuivre }
    : { label: labelSuivre, action: onSuivre };
  const arriveeCourt = suivi.arrivee.replace(/,?\s*Lomé$/i, '');
  const distance = distanceRestante(suivi.depart, suivi.arrivee, suivi.phase);
  const rond = 'flex size-[42px] shrink-0 items-center justify-center rounded-full bg-[#6D28D9] text-white';

  useEffect(() => {
    if (suivi.phase !== 'livree') {
      setMerci(false);
      return;
    }
    setMerci(true);
    const id = window.setTimeout(() => setMerci(false), 3200);
    return () => window.clearTimeout(id);
  }, [suivi.phase, suivi.dossierId]);

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-[28px] bg-white shadow-[0px_8px_24px_0px_rgba(28,25,23,0.08)]" data-name="Widget livraison">
      <div className="relative h-[230px] w-full">
        <CarteLive
          departNom={suivi.depart}
          arriveeNom={suivi.arrivee}
          phase={suivi.phase}
          vehicule={vehicule}
          personne={personne}
        />
        <div className="absolute left-[12px] top-[12px] z-10 rounded-full bg-white px-[10px] py-[6px] text-[11px] font-semibold text-[#111827] shadow-sm">
          #{suivi.dossierId}
        </div>
        <div className="absolute right-[12px] top-[12px] z-10 rounded-full bg-white/95 px-[10px] py-[6px] text-[11px] font-semibold text-[#111827] shadow-sm">
          {personne.precis ? 'Vous' : arriveeCourt}
        </div>
        {merci && <MotionConfiance lieu={arriveeCourt} />}
      </div>

      <div className="grid grid-cols-2 gap-[8px] px-[16px] py-[12px]">
        <div className="min-w-0">
          <p className="text-[12px] text-[#9CA3AF]">Distance restante</p>
          <p className="mt-[2px] text-[18px] font-bold leading-none text-[#111827]">{distance}</p>
        </div>
        <div className="min-w-0 border-l border-[#F3F4F6] pl-[12px]">
          <p className="text-[12px] text-[#9CA3AF]">Colis</p>
          <p className="mt-[2px] truncate text-[18px] font-bold leading-none text-[#111827]">{suivi.objet}</p>
        </div>
      </div>

      <div className="flex flex-col gap-[12px] px-[12px] pb-[14px]">
        <div className="flex items-center gap-[10px] rounded-[22px] bg-[#111827] px-[12px] py-[12px] text-white">
          <span className="relative flex size-[44px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1F2937] text-[12px] font-semibold">
            <PhotoProfil photoId={suivi.partenaire.photoId} />
            {!suivi.partenaire.photoId && suivi.partenaire.ini}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold leading-[1.25]">{TITRE[suivi.phase]}</span>
            <span className="mt-[2px] block truncate text-[12px] text-white/70">
              {suivi.partenaire.nom} · {SOUS[suivi.phase]}
            </span>
          </span>
          {suivi.partenaire.telephone && onSms && (
            <button type="button" onClick={onSms} className={rond} aria-label="Écrire au livreur">
              <IconMessage />
            </button>
          )}
          {suivi.partenaire.telephone && onAppeler && (
            <button type="button" onClick={onAppeler} className={rond} aria-label="Appeler le livreur">
              <IconPhone />
            </button>
          )}
        </div>

        <div className="flex items-end justify-between gap-[12px] px-[4px]">
          <div className="min-w-0">
            <p className="text-[12px] text-[#9CA3AF]">Statut de la livraison</p>
            <p className="font-logo text-[26px] font-bold leading-none text-[#6D28D9]">{STATUT[suivi.phase]}</p>
          </div>
          <p className="shrink-0 text-[13px] font-semibold text-[#111827]">{suivi.montant}</p>
        </div>

        <button
          type="button"
          onClick={cta.action}
          className="flex h-[48px] w-full items-center justify-center rounded-full bg-[#111827] text-[14px] font-semibold text-white"
        >
          {cta.label}
        </button>
      </div>
    </div>
  );
}
