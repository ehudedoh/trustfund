/** Pastille blanche style icône d’app (nombre de notifs non lues). */
export function BadgeNotif({ count }: { count: number }) {
  if (count <= 0) return null;
  const label = count > 9 ? '9+' : String(count);
  return (
    <span
      aria-label={`${count} notification${count > 1 ? 's' : ''} non lue${count > 1 ? 's' : ''}`}
      className="absolute -right-[2px] -top-[2px] z-10 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-[4px] text-[10px] font-semibold leading-none text-[#111827] shadow-[0_1px_3px_rgba(15,10,26,0.18)] ring-2 ring-[var(--role\/page-bg,#f4f0fa)]"
    >
      {label}
    </span>
  );
}

export function notifsNonLues(
  notifications: { compteId: string; lue: boolean }[],
  compteId: string | undefined,
): number {
  if (!compteId) return 0;
  return notifications.filter((n) => n.compteId === compteId && !n.lue).length;
}
