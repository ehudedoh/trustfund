/** Les 4 points du code PIN (géométrie identique au SVG Figma « Points PIN »). */
export function PointsPin({ remplis, erreur = false }: { remplis: number; erreur?: boolean }) {
  const plein = erreur ? 'var(--tf-danger, #B91C1C)' : '#6D28D9';
  return (
    <svg className="absolute block inset-0 max-w-none size-full" width="112" height="16" viewBox="0 0 112 16" fill="none" aria-hidden="true">
      {[8, 40, 72, 104].map((cx, i) =>
        i < remplis ? (
          <circle key={cx} cx={cx} cy="8" r="8" fill={plein} />
        ) : (
          <circle key={cx} cx={cx} cy="8" r="7.25" fill="white" strokeWidth="1.5" stroke={erreur ? plein : '#E5E7EB'} />
        ),
      )}
    </svg>
  );
}
