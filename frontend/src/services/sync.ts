import type { Dossier, NotificationLocale } from '../data/types';
import { apiRequest, getAccessToken } from './api';
import { mettreAJourEtat } from './stockage';

export async function syncerDepuisApi(): Promise<{ ok: true } | { ok: false; erreur: string }> {
  if (!getAccessToken()) {
    return { ok: false, erreur: 'Non connecté au backend.' };
  }
  const dossiers = await apiRequest<{ items: Dossier[] }>('/api/v1/dossiers');
  if (!dossiers.ok) return { ok: false, erreur: dossiers.error };
  const notifs = await apiRequest<{ items: NotificationLocale[] }>('/api/v1/notifications');
  mettreAJourEtat((e) => ({
    ...e,
    dossiers: dossiers.data.items ?? [],
    notifications: notifs.ok ? notifs.data.items ?? [] : e.notifications,
  }));
  return { ok: true };
}

export function fusionnerDossier(dossier: Dossier): void {
  if (!dossier?.id) return;
  mettreAJourEtat((e) => ({
    ...e,
    dossiers: [dossier, ...e.dossiers.filter((d) => d.id !== dossier.id)],
  }));
}
