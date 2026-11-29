import type { EtapeDossier, PreuveMeta } from '../data/types';
import { apiRequest } from './api';
import { dossiersService } from './dossiers';
import { nouvelId } from './format';
import { idbLire, idbSauver, type FichierIdb } from './idb';

const CLE_META = 'trustfund.preuves.meta.v1';
const CLE_FILE = 'trustfund.preuves.file.v1';

function lireMeta(): PreuveMeta[] {
  try {
    return JSON.parse(localStorage.getItem(CLE_META) ?? '[]') as PreuveMeta[];
  } catch {
    return [];
  }
}

function ecrireMeta(m: PreuveMeta[]) {
  localStorage.setItem(CLE_META, JSON.stringify(m));
}

function notifier() {
  window.dispatchEvent(new Event('trustfund-preuves'));
}

function lireFile(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CLE_FILE) ?? '[]') as string[];
  } catch {
    return [];
  }
}

function ecrireFile(ids: string[]) {
  localStorage.setItem(CLE_FILE, JSON.stringify(ids));
}

function position(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  });
}

async function envoyerUne(id: string): Promise<void> {
  const metas = lireMeta();
  const i = metas.findIndex((m) => m.id === id);
  if (i < 0) return;
  if (!navigator.onLine) return;
  const meta = metas[i];
  const dossier = dossiersService.parId(meta.dossierId);
  const trancheId =
    meta.trancheId || dossier?.tranches.find((t) => t.etape !== 'paye')?.id || dossier?.tranches[0]?.id;
  if (!trancheId) return;

  const fichier = await idbLire(id);
  if (!fichier) return;
  const gps =
    (await position()) ??
    (dossier && 'latitude' in dossier && (dossier as DossierGps).latitude != null
      ? {
          lat: Number((dossier as DossierGps).latitude),
          lng: Number((dossier as DossierGps).longitude),
        }
      : null);
  if (!gps) return;

  const body = new FormData();
  body.append('tranche_id', trancheId);
  body.append('latitude', String(gps.lat));
  body.append('longitude', String(gps.lng));
  body.append('captured_at', meta.captureLe);
  body.append('capture_source', 'camera');
  body.append('image', fichier.blob, 'preuve.jpg');

  const r = await apiRequest<{ proof_id: string; warnings?: string[] }>('/api/v1/proofs', {
    method: 'POST',
    body,
  });
  if (!r.ok) {
    metas[i] = { ...meta, enFile: true };
    ecrireMeta(metas);
    if (!lireFile().includes(id)) ecrireFile([id, ...lireFile()]);
    notifier();
    throw new Error(r.error);
  }
  metas[i] = {
    ...meta,
    id: r.data.proof_id || meta.id,
    trancheId,
    enFile: false,
    envoyeLe: new Date().toISOString(),
  };
  ecrireMeta(metas);
  ecrireFile(lireFile().filter((x) => x !== id));
  notifier();
}

type DossierGps = { latitude?: number; longitude?: number };

export const preuvesService = {
  async capturer(opts: {
    dossierId: string;
    etape: EtapeDossier;
    trancheId?: string;
    blob: Blob;
  }): Promise<PreuveMeta> {
    const id = nouvelId('prv');
    const captureLe = new Date().toISOString();
    const fichier: FichierIdb = {
      id,
      blob: opts.blob,
      mime: opts.blob.type || 'image/jpeg',
      creeLe: captureLe,
      meta: { dossierId: opts.dossierId, etape: opts.etape },
    };
    await idbSauver(fichier);
    const meta: PreuveMeta = {
      id,
      dossierId: opts.dossierId,
      etape: opts.etape,
      trancheId: opts.trancheId,
      captureLe,
      enFile: true,
      envoyeLe: undefined,
    };
    ecrireMeta([meta, ...lireMeta()]);
    ecrireFile([id, ...lireFile()]);
    notifier();
    try {
      await envoyerUne(id);
    } catch {
      /* file d'attente + message via écran */
    }
    return lireMeta().find((m) => m.dossierId === opts.dossierId && m.captureLe === captureLe) ?? meta;
  },

  reattribuer(ancien: string, nouveau: string): void {
    ecrireMeta(lireMeta().map((m) => (m.dossierId === ancien ? { ...m, dossierId: nouveau } : m)));
    notifier();
    void preuvesService.viderFile();
  },

  supprimer(id: string): void {
    ecrireMeta(lireMeta().filter((m) => m.id !== id));
    ecrireFile(lireFile().filter((x) => x !== id));
    notifier();
  },

  lister(dossierId?: string): PreuveMeta[] {
    const all = lireMeta();
    return dossierId ? all.filter((m) => m.dossierId === dossierId) : all;
  },

  file(): PreuveMeta[] {
    const ids = new Set(lireFile());
    return lireMeta().filter((m) => ids.has(m.id));
  },

  async url(id: string): Promise<string | null> {
    const f = await idbLire(id);
    if (!f) return null;
    return URL.createObjectURL(f.blob);
  },

  async viderFile(): Promise<void> {
    for (const id of [...lireFile()]) {
      try {
        await envoyerUne(id);
      } catch {
        /* reste en file */
      }
    }
  },

  demarrerSyncAuto(): () => void {
    const onOnline = () => {
      void preuvesService.viderFile();
    };
    window.addEventListener('online', onOnline);
    if (navigator.onLine) void preuvesService.viderFile();
    return () => window.removeEventListener('online', onOnline);
  },
};
