import { useEffect, useState } from 'react';
import type { PreuveMeta } from '../data/types';
import { preuvesService } from '../services/preuves';

/** Preuves (photos horodatées) d'un dossier, mises à jour dès qu'une photo est prise ou envoyée. */
export function usePreuves(dossierId?: string): PreuveMeta[] {
  const [liste, setListe] = useState<PreuveMeta[]>(() => (dossierId ? preuvesService.lister(dossierId) : []));
  useEffect(() => {
    const maj = () => setListe(dossierId ? preuvesService.lister(dossierId) : []);
    maj();
    window.addEventListener('trustfund-preuves', maj);
    window.addEventListener('storage', maj);
    return () => {
      window.removeEventListener('trustfund-preuves', maj);
      window.removeEventListener('storage', maj);
    };
  }, [dossierId]);
  return liste;
}
