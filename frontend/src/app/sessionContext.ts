import { createContext, useContext } from 'react';
import type { Compte, EtatLocal, Session } from '../data/types';

export interface SessionCtxValue {
  etat: EtatLocal;
  session: Session | null;
  compte: Compte | null;
  refresh: () => void;
}

export const SessionCtx = createContext<SessionCtxValue | null>(null);

export function useSessionApp(): SessionCtxValue {
  const ctx = useContext(SessionCtx);
  if (!ctx) throw new Error('useSessionApp hors SessionProvider');
  return ctx;
}
