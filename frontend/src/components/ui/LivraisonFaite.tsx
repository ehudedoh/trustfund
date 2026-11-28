import type { SuiviLivraison } from '../../services/vues';

/** Livraison terminée : une coche et les faits, sans carte ni appel. */
export function LivraisonFaite({ suivi }: { suivi: SuiviLivraison }) {
  const lieu = suivi.arrivee.replace(/,?\s*Lomé$/i, '');
  return (
    <article className="flex w-full flex-col items-center rounded-[28px] bg-white px-[20px] py-[28px] text-center shadow-[0px_8px_24px_0px_rgba(28,25,23,0.08)]" data-name="Livraison faite">
      <span className="flex size-[64px] items-center justify-center rounded-full bg-[#22C93A] text-white shadow-[0px_8px_16px_rgba(34,201,58,0.28)]" aria-hidden>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M7 16.5 13.2 23 25 10" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p className="mt-[16px] font-logo text-[22px] font-bold leading-[1.15] text-[#111827]">Livraison faite</p>
      <p className="mt-[6px] text-[15px] font-semibold text-[#111827]">{suivi.objet}</p>
      <p className="mt-[4px] text-[13px] text-[#78716C]">Livré à {lieu}</p>
      <p className="mt-[2px] text-[13px] text-[#78716C]">{suivi.partenaire.nom} · {suivi.montant}</p>
      <p className="mt-[10px] text-[12px] font-semibold text-[#6D28D9]">#{suivi.dossierId}</p>
    </article>
  );
}
