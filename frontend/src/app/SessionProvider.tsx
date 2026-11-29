import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getAccessToken, pingBackend } from '../services/api';
import { installerOutilDemo } from '../services/demo';
import { preuvesService } from '../services/preuves';
import { ecouterEtat, lireEtat } from '../services/stockage';
import { syncerDepuisApi } from '../services/sync';
import { SessionCtx } from './sessionContext';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState(lireEtat);

  const refresh = useCallback(() => setEtat(lireEtat()), []);

  useEffect(() => ecouterEtat(refresh), [refresh]);
  useEffect(() => preuvesService.demarrerSyncAuto(), []);
  useEffect(() => installerOutilDemo(), []);
  useEffect(() => {
    void pingBackend().then((result) => {
      if (result.ok) {
        console.info('[TrustFund] backend', result.data.service, result.data.status);
        if (getAccessToken()) void syncerDepuisApi();
      } else {
        console.warn('[TrustFund] backend:', result.error);
      }
    });
  }, []);

  const session = etat.session;
  const compte = useMemo(
    () => (session ? etat.comptes.find((c) => c.id === session.compteId) ?? null : null),
    [etat.comptes, session],
  );

  const value = useMemo(
    () => ({ etat, session, compte, refresh }),
    [etat, session, compte, refresh],
  );

  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
