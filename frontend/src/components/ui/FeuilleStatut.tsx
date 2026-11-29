/** Feuille succès / alerte / info — Michel modele_08 / 09. */
export function FeuilleStatut({
  variant = 'info',
  titre,
  texte,
  action,
  onAction,
}: {
  variant?: 'succes' | 'alerte' | 'info';
  titre: string;
  texte: string;
  action?: string;
  onAction?: () => void;
}) {
  const styles = {
    succes: {
      bg: 'bg-[var(--role\/soft,#ede7fb)]',
      icon: '#6D28D9',
      ring: 'ring-[var(--role\/primary,#6d28d9)]/15',
    },
    alerte: {
      bg: 'bg-[#FFF1E0]',
      icon: '#B45309',
      ring: 'ring-[#B45309]/15',
    },
    info: {
      bg: 'bg-white',
      icon: '#6D28D9',
      ring: 'ring-black/5',
    },
  }[variant];

  return (
    <div className={`flex w-full min-w-0 flex-col items-center gap-[12px] rounded-[28px] ${styles.bg} p-[20px] text-center shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] ring-1 ${styles.ring}`} data-name="Feuille statut">
      <div className="flex size-[64px] items-center justify-center rounded-full bg-white shadow-sm" style={{ color: styles.icon }}>
        {variant === 'succes' ? (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M20 7 10 17l-5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : variant === 'alerte' ? (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 9v4M12 17h.01M10.3 4.3 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-logo text-[18px] font-bold text-[color:var(--color\/text,#111827)]">{titre}</p>
        <p className="mt-[4px] text-[13px] leading-[1.4] text-[color:var(--color\/text-muted,#4b5563)]">{texte}</p>
      </div>
      {action && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-[4px] flex h-[44px] w-full items-center justify-center rounded-[999px] bg-[var(--role\/primary,#6d28d9)] text-[14px] font-semibold text-white shadow-[0px_4px_10px_0px_rgba(109,40,217,0.2)]"
        >
          {action}
        </button>
      )}
    </div>
  );
}
