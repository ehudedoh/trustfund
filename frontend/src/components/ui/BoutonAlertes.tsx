import { useState } from 'react';
import { alertesADemander, alertesAutorisees, demanderAlertes } from '../../services/notifsNavigateur';

/** Demande l’autorisation d’afficher les alertes TrustFund sur l’appareil. */
export function BoutonAlertes() {
  const [fait, setFait] = useState(alertesAutorisees);
  if (fait || !alertesADemander()) return null;
  return (
    <button
      type="button"
      onClick={() => {
        demanderAlertes();
        setFait(true);
      }}
      className="flex h-[44px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[14px] font-medium text-[var(--color\/brand,#6d28d9)]"
    >
      Afficher les alertes sur cet appareil
    </button>
  );
}
