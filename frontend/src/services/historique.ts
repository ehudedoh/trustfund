import type { EntreeHistorique, Role } from '../data/types';
import { lireEtat, mettreAJourEtat } from './stockage';

export const historiqueService = {
  pourCompte(compteId: string, limite = 20): EntreeHistorique[] {
    return lireEtat()
      .historique.filter((h) => h.compteId === compteId)
      .slice(0, limite);
  },

  pourRole(role: Role, limite = 20): EntreeHistorique[] {
    return lireEtat()
      .historique.filter((h) => h.role === role)
      .slice(0, limite);
  },
};

export const notificationsService = {
  pourCompte(compteId: string) {
    return lireEtat().notifications.filter((n) => n.compteId === compteId);
  },
  marquerLue(id: string) {
    mettreAJourEtat((e) => ({
      ...e,
      notifications: e.notifications.map((n) => (n.id === id ? { ...n, lue: true } : n)),
    }));
    void import('./api').then(({ apiRequest }) =>
      apiRequest(`/api/v1/notifications/${id}/read`, { method: 'POST' }),
    );
  },
};

export const transactionsService = {
  lister() {
    return lireEtat().transactions;
  },
  parId(id: string) {
    return lireEtat().transactions.find((t) => t.id === id);
  },
};

export const brouillonService = {
  get<T>(cle: string): T | undefined {
    return lireEtat().brouillons[cle] as T | undefined;
  },
  set(cle: string, valeur: unknown) {
    mettreAJourEtat((e) => ({
      ...e,
      brouillons: { ...e.brouillons, [cle]: valeur },
    }));
  },
  clear(cle: string) {
    mettreAJourEtat((e) => {
      const { [cle]: _, ...rest } = e.brouillons;
      return { ...e, brouillons: rest };
    });
  },
};
