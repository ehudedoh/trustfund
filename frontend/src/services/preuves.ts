import type { EtapeDossier, PreuveMeta } from '../data/types';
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

/** Prévient les écrans (même onglet) qu'une preuve a changé. */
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

async function envoyerUne(id: string): Promise<void> {
  const metas = lireMeta();
  const i = metas.findIndex((m) => m.id === id);
  if (i < 0) return;
  // Hors connexion : la photo reste dans la file, l'envoi reprendra au retour du réseau
  if (!navigator.onLine) return;
  // Simulation d'envoi
  await new Promise((r) => setTimeout(r, 400));
  metas[i] = { ...metas[i], enFile: false, envoyeLe: new Date().toISOString() };
  ecrireMeta(metas);
  ecrireFile(lireFile().filter((x) => x !== id));
  notifier();
}

export const preuvesService = {
  async capturer(opts: {
    dossierId: string;
    etape: EtapeDossier;
    trancheId?: string;
    blob: Blob;
  }): Promise<PreuveMeta> {
    const id = nouvelId('prv');
    const captureLe = new Date().toISOString(); // horodatage réel de la prise
    const offline = !navigator.onLine;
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
      enFile: offline,
      envoyeLe: offline ? undefined : captureLe,
    };
    const metas = [meta, ...lireMeta()];
    ecrireMeta(metas);
    if (offline) ecrireFile([id, ...lireFile()]);
    notifier();
    return meta;
  },

  /** Rattache au dossier créé les photos prises pendant le brouillon. */
  reattribuer(ancien: string, nouveau: string): void {
    ecrireMeta(lireMeta().map((m) => (m.dossierId === ancien ? { ...m, dossierId: nouveau } : m)));
    notifier();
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
      await envoyerUne(id);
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
