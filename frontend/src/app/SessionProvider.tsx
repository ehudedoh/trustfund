import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { regulariserAnciensVersements } from '../services/caisse';
import { installerOutilDemo } from '../services/demo';
import { activerLocalisation } from '../services/localisation';
import { preuvesService } from '../services/preuves';
import { ecouterEtat, lireEtat } from '../services/stockage';
import { SessionCtx } from './sessionContext';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState(lireEtat);

  const refresh = useCallback(() => setEtat(lireEtat()), []);

  useEffect(() => ecouterEtat(refresh), [refresh]);
  useEffect(() => preuvesService.demarrerSyncAuto(), []);
  useEffect(() => installerOutilDemo(), []);
  useEffect(() => regulariserAnciensVersements(), []);

  const session = etat.session;
  const compte = useMemo(
    () => (session ? etat.comptes.find((c) => c.id === session.compteId) ?? null : null),
    [etat.comptes, session],
  );

  useEffect(() => {
    if (!session?.pinValide) return;
    if (session.role !== 'beneficiaire' && session.role !== 'fournisseur') return;
    void activerLocalisation();
  }, [session?.role, session?.pinValide, session?.compteId]);

  const value = useMemo(
    () => ({ etat, session, compte, refresh }),
    [etat, session, compte, refresh],
  );

  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
