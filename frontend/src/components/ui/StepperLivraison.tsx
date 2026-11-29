import type { SuiviLivraison } from '../../services/vues';

const DETAIL: Record<SuiviLivraison['phase'], string> = {
  preparation: 'Commande préparée chez le fournisseur à Lomé.',
  en_route: 'Colis en chemin dans Lomé — suivi en direct (GMT).',
  a_constater: 'Confirmez la réception avec une photo horodatée.',
  livree: 'Livraison confirmée et enregistrée à Lomé.',
};

/** Stepper vertical type tracking details — étapes de livraison. */
export function StepperLivraison({ suivi }: { suivi: SuiviLivraison }) {
  return (
    <div className="w-full min-w-0 rounded-[24px] bg-[var(--color\/surface,white)] p-[16px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]" data-name="Stepper livraison">
      <div className="mb-[14px] flex items-start justify-between gap-[12px]">
        <div className="min-w-0">
          <p className="text-[12px] font-medium uppercase tracking-[1px] text-[color:var(--color\/text-muted,#4b5563)]">
            Parcours livraison
          </p>
          <p className="mt-[2px] truncate text-[13px] font-medium text-[color:var(--color\/text,#111827)]">
            {suivi.objet} · {suivi.dossierId}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--role\/soft,#ede7fb)] px-[10px] py-[4px] text-[11px] font-semibold text-[var(--role\/primary,#6d28d9)]">
          {suivi.etapeCourante}
        </span>
      </div>

      <div className="mb-[16px] grid grid-cols-2 gap-[8px] rounded-[16px] bg-[#F8F7FC] p-[12px]">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[color:var(--color\/text-muted,#4b5563)]">Départ</p>
          <p className="truncate text-[13px] font-semibold text-[color:var(--color\/text,#111827)]">{suivi.depart}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[color:var(--color\/text-muted,#4b5563)]">Arrivée · Lomé</p>
          <p className="truncate text-[13px] font-semibold text-[color:var(--color\/text,#111827)]">
            {suivi.heureArrivee !== '—' ? `${suivi.arrivee} · ${suivi.heureArrivee}` : suivi.arrivee}
          </p>
        </div>
      </div>

      <ol className="flex flex-col gap-[0]">
        {suivi.etapes.map((e, i) => {
          const dernier = i === suivi.etapes.length - 1;
          return (
            <li key={e.cle} className="flex gap-[12px]">
              <div className="flex w-[22px] shrink-0 flex-col items-center">
                <div
                  className={`flex size-[22px] items-center justify-center rounded-[11px] ${
                    e.courant
                      ? 'bg-[var(--role\/primary,#6d28d9)] ring-4 ring-[var(--role\/soft,#ede7fb)]'
                      : e.fait
                        ? 'bg-[var(--role\/primary,#6d28d9)]'
                        : 'border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white'
                  }`}
                >
                  {e.fait && !e.courant && (
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden>
                      <path d="M2.5 6.2 4.8 8.5 9.5 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {e.courant && <span className="size-[8px] rounded-full bg-white" />}
                </div>
                {!dernier && (
                  <div className={`my-[2px] w-[2px] flex-1 min-h-[28px] rounded ${e.fait ? 'bg-[var(--role\/primary,#6d28d9)]' : 'bg-[var(--color\/border,#e5e7eb)]'}`} />
                )}
              </div>
              <div className={`min-w-0 flex-1 pb-[16px] ${dernier ? 'pb-0' : ''}`}>
                <div className="flex items-center justify-between gap-[8px]">
                  <p className={`text-[14px] font-medium ${e.courant || e.fait ? 'text-[color:var(--color\/text,#111827)]' : 'text-[color:var(--color\/text-muted,#4b5563)]'}`}>
                    {e.label}
                  </p>
                  {e.courant && (
                    <span className="shrink-0 rounded-[10px] bg-[var(--role\/soft,#ede7fb)] px-[8px] py-[2px] text-[10px] font-medium text-[var(--role\/primary,#6d28d9)]">
                      Maintenant
                    </span>
                  )}
                  {e.fait && !e.courant && (
                    <span className="shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)]">Fait</span>
                  )}
                </div>
                {e.courant && (
                  <p className="mt-[2px] text-[12px] text-[color:var(--color\/text-muted,#4b5563)]">{DETAIL[e.cle]}</p>
                )}
                {e.courant && suivi.enDirect && (
                  <p className="mt-[4px] text-[12px] font-medium text-[var(--role\/primary,#6d28d9)]">
                    Position en direct · {suivi.arrivee}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
