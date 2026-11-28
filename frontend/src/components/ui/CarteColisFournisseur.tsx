import { useSyncExternalStore } from 'react';
import type { SuiviLivraison } from '../../services/vues';
import { ecouterPosition, lirePosition, vehiculeLivraison } from '../../services/localisation';
import { CarteLive } from './CarteLive';

const ACTION: Record<SuiviLivraison['phase'], string> = {
  preparation: 'Je prends ce colis',
  en_route: 'Continuer la livraison',
  a_constater: 'Continuer la livraison',
  livree: 'Voir la livraison',
};

const STATUT: Record<SuiviLivraison['phase'], string> = {
  preparation: 'À prendre',
  en_route: 'En course',
  a_constater: 'Sur place',
  livree: 'Livré',
};

/** Une livraison du fournisseur : le colis, le trajet, et le choix de le prendre. */
export function CarteColisFournisseur({ suivi, onPrendre }: { suivi: SuiviLivraison; onPrendre: () => void }) {
  const personne = useSyncExternalStore(ecouterPosition, lirePosition, lirePosition);
  const depart = suivi.depart.replace(/,?\s*Lomé$/i, '');
  const arrivee = suivi.arrivee.replace(/,?\s*Lomé$/i, '');
  const trajet = depart.toLowerCase() === arrivee.toLowerCase() ? `Livraison à ${arrivee}` : `${depart} → ${arrivee}`;

  return (
    <article className="w-full shrink-0 overflow-hidden rounded-[24px] bg-white shadow-[0px_8px_24px_0px_rgba(28,25,23,0.08)]" data-name="Colis fournisseur">
      <div className="relative h-[168px] w-full">
        <CarteLive
          departNom={suivi.depart}
          arriveeNom={suivi.arrivee}
          phase={suivi.phase}
          vehicule={vehiculeLivraison(suivi.dossierId)}
          personne={personne}
        />
        <div className="absolute left-[10px] top-[10px] z-10 rounded-full bg-white py-[4px] pl-[10px] pr-[10px] shadow-[0px_6px_16px_rgba(28,25,23,0.12)]">
          <span className="block text-[12px] font-semibold leading-none text-[#111827]">{suivi.objet}</span>
          <span className="mt-[2px] block text-[10px] text-[#78716C]">#{suivi.dossierId}</span>
        </div>
        <div className="absolute right-[10px] top-[10px] z-10 rounded-full bg-[#111827] px-[10px] py-[6px] text-[11px] font-semibold text-white">
          {STATUT[suivi.phase]}
        </div>
      </div>
      <div className="flex flex-col gap-[10px] px-[12px] pb-[12px] pt-[10px]">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-[#111827]">{trajet}</p>
          <p className="truncate text-[12px] text-[#78716C]">{suivi.partenaire.nom} · {suivi.montant}</p>
        </div>
        <button
          type="button"
          onClick={onPrendre}
          className={`flex h-[44px] w-full items-center justify-center rounded-full text-[14px] font-semibold ${
            suivi.phase === 'livree'
              ? 'border border-[#E7E5E4] bg-white text-[#111827]'
              : 'bg-[#111827] text-white'
          }`}
        >
          {ACTION[suivi.phase]}
        </button>
      </div>
    </article>
  );
}
