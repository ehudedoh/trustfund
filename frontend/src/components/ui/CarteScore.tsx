import { useEffect, useId, useState } from 'react';

const TAILLE = 92;
const CX = TAILLE / 2;
const CY = TAILLE / 2;
const RAYON = 26;
const CIRCONFERENCE = 2 * Math.PI * RAYON;

/** Une seule teinte pour l’arc et le %, selon le score. */
function couleurDynamique(ok: boolean) {
  return ok ? '#3DFF4A' : '#FF2A2A';
}

type Props = {
  score?: number;
  seuil?: number;
  legende: string;
  nodeId?: string;
};

/**
 * Carte noire du score : un seul arc néon, sans piste derrière le cercle.
 * La teinte suit le score (rouge sous le seuil, vert au-dessus).
 */
export function CarteScore({ score, seuil = 80, legende, nodeId }: Props) {
  const filtre = useId().replace(/:/g, '');
  const defini = score !== undefined && Number.isFinite(score);
  const valeur = defini ? Math.max(0, Math.min(100, score)) : 0;
  const ok = defini && valeur >= seuil;
  const couleur = defini ? couleurDynamique(ok) : '#6B7280';
  const [arc, setArc] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setArc(valeur / 100));
    return () => cancelAnimationFrame(id);
  }, [valeur]);

  const chiffre = defini ? String(Math.round(valeur)) : '—';

  return (
    <div
      className="flex w-full shrink-0 items-center gap-[16px] rounded-[32px] bg-black px-[18px] py-[14px] shadow-[0px_8px_28px_0px_rgba(0,0,0,0.22)]"
      data-node-id={nodeId}
      data-name="Carte score"
      role="img"
      aria-label={defini ? `Score de confiance ${chiffre} pour cent. ${legende}` : `Score de confiance non défini. ${legende}`}
    >
      <svg
        width={TAILLE}
        height={TAILLE}
        viewBox={`0 0 ${TAILLE} ${TAILLE}`}
        className="shrink-0 -rotate-90 overflow-visible"
        aria-hidden
      >
        <defs>
          <filter id={filtre} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="3.4" result="flou" />
            <feMerge>
              <feMergeNode in="flou" />
              <feMergeNode in="flou" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {defini && (
          <>
            <circle
              cx={CX}
              cy={CY}
              r={RAYON}
              fill="none"
              stroke={couleur}
              strokeWidth={11}
              strokeLinecap="round"
              strokeDasharray={CIRCONFERENCE}
              strokeDashoffset={CIRCONFERENCE * (1 - arc)}
              filter={`url(#${filtre})`}
              style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            <circle
              cx={CX}
              cy={CY}
              r={RAYON}
              fill="none"
              stroke={couleur}
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={CIRCONFERENCE}
              strokeDashoffset={CIRCONFERENCE * (1 - arc)}
              style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </>
        )}
      </svg>
      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <p className="font-logo font-bold leading-none text-white">
          <span className="text-[40px] tracking-[-1px]">{chiffre}</span>
          {defini && (
            <span className="ml-[6px] text-[26px]" style={{ color: couleur }}>
              %
            </span>
          )}
        </p>
        <p className="font-sans text-[12px] font-normal leading-[16px] text-white/85">{legende}</p>
      </div>
    </div>
  );
}
