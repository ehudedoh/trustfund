import { useEffect, useRef, useState } from 'react';

const TAILLE = 72;
const CX = TAILLE / 2;
const CY = TAILLE / 2;
const RAYON = 30;
const STROKE = 3;
const CIRCONFERENCE = 2 * Math.PI * RAYON;

export function formatTempsSms(sec: number) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

type Props = {
  dureeSec?: number;
  /** Incrémente pour relancer (après renvoi SMS). */
  relanceCle?: number | string;
  onTermine?: () => void;
  onTick?: (restantSec: number) => void;
  className?: string;
  nodeId?: string;
};

/**
 * Minuteur SMS unique : piste grise + arc violet qui se referme, temps restant au centre.
 */
export function CompteReboursCercle({
  dureeSec = 30,
  relanceCle = 0,
  onTermine,
  onTick,
  className,
  nodeId = '183:4865',
}: Props) {
  const [restant, setRestant] = useState(dureeSec);
  const [progress, setProgress] = useState(1);
  const onTermineRef = useRef(onTermine);
  const onTickRef = useRef(onTick);
  onTermineRef.current = onTermine;
  onTickRef.current = onTick;

  useEffect(() => {
    setRestant(dureeSec);
    setProgress(1);
    onTickRef.current?.(dureeSec);
    const debut = performance.now();
    let emis = false;
    let raf = 0;

    const tick = (now: number) => {
      const reste = Math.max(0, dureeSec - (now - debut) / 1000);
      setRestant(reste);
      setProgress(reste / dureeSec);
      onTickRef.current?.(reste);
      if (reste <= 0) {
        if (!emis) {
          emis = true;
          onTermineRef.current?.();
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dureeSec, relanceCle]);

  return (
    <div
      data-node-id={nodeId}
      data-name="Cercle"
      className={className ?? 'relative shrink-0 size-[72px]'}
      role="timer"
      aria-live="polite"
      aria-label={`Temps restant ${formatTempsSms(restant)}`}
    >
      <svg
        width={TAILLE}
        height={TAILLE}
        viewBox={`0 0 ${TAILLE} ${TAILLE}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden
      >
        <circle
          cx={CX}
          cy={CY}
          r={RAYON}
          fill="none"
          stroke="var(--color/border, #e5e7eb)"
          strokeWidth={STROKE}
        />
        <circle
          cx={CX}
          cy={CY}
          r={RAYON}
          fill="none"
          stroke="var(--role/primary, #6d28d9)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCONFERENCE}
          strokeDashoffset={CIRCONFERENCE * (1 - progress)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-sans text-[14px] font-semibold tabular-nums text-[color:var(--color/text,#111827)]">
        {formatTempsSms(restant)}
      </span>
    </div>
  );
}
