/**
 * Position du bénéficiaire.
 * Le GPS est accepté seulement s’il tombe en Afrique.
 * Sinon le suivi reste calé sur le quartier de livraison à Lomé.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface PositionAfrique extends LatLng {
  /** Vrai quand le GPS de l’appareil est en Afrique. */
  precis: boolean;
}

const LOME: LatLng = { lat: 6.1725, lng: 1.2123 };

const LIEUX: { cle: string; lat: number; lng: number }[] = [
  { cle: 'adidogome', lat: 6.1912, lng: 1.1456 },
  { cle: 'tokoin', lat: 6.1758, lng: 1.2114 },
  { cle: 'agoe-nyive', lat: 6.235, lng: 1.168 },
  { cle: 'agoe', lat: 6.2284, lng: 1.1788 },
  { cle: 'nyive', lat: 6.241, lng: 1.162 },
  { cle: 'nyekonakpoe', lat: 6.1495, lng: 1.1982 },
  { cle: 'kodjoviakope', lat: 6.1268, lng: 1.2012 },
  { cle: 'hedzranawoe', lat: 6.1742, lng: 1.2468 },
  { cle: 'grand marche', lat: 6.1375, lng: 1.2228 },
  { cle: '13 janvier', lat: 6.1308, lng: 1.2214 },
  { cle: 'kpalime', lat: 6.178, lng: 1.168 },
  { cle: 'cacaveli', lat: 6.1865, lng: 1.1675 },
  { cle: 'amoutive', lat: 6.1312, lng: 1.2555 },
  { cle: 'kegue', lat: 6.1855, lng: 1.2675 },
  { cle: 'djidjole', lat: 6.1595, lng: 1.2075 },
  { cle: 'dekon', lat: 6.1678, lng: 1.231 },
  { cle: 'attiegou', lat: 6.208, lng: 1.152 },
  { cle: 'forever', lat: 6.202, lng: 1.196 },
  { cle: 'be', lat: 6.1408, lng: 1.2472 },
  { cle: 'lome', lat: 6.1375, lng: 1.2123 },
];

let courante: PositionAfrique = { ...LOME, precis: false };
const auditeurs = new Set<() => void>();
let demande: Promise<PositionAfrique> | null = null;

function cleLieu(brut: string): string {
  return brut
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Le point est sur le continent (Togo compris, Europe exclue). */
export function dansAfrique(lat: number, lng: number): boolean {
  return lat >= -35 && lat <= 37.5 && lng >= -25 && lng <= 52;
}

export function distanceMetres(a: LatLng, b: LatLng): number {
  const r = 6371000;
  const p1 = (a.lat * Math.PI) / 180;
  const p2 = (b.lat * Math.PI) / 180;
  const dp = ((b.lat - a.lat) * Math.PI) / 180;
  const dl = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * r * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Quartier togolais → coordonnées. Un lieu inconnu reste dans le Grand Lomé. */
export function lieuVersPoint(brut: string): LatLng {
  const cle = cleLieu(brut);
  const connu = [...LIEUX].sort((a, b) => b.cle.length - a.cle.length).find((l) => cle.includes(l.cle));
  if (connu) return { lat: connu.lat, lng: connu.lng };
  let h = 0;
  for (let i = 0; i < cle.length; i++) h = (h * 33 + cle.charCodeAt(i)) >>> 0;
  return {
    lat: 6.13 + (h % 800) / 8000,
    lng: 1.15 + ((h >> 8) % 800) / 8000,
  };
}

/**
 * Destination du colis.
 * GPS précis et proche du quartier : on suit la personne.
 * GPS hors d’Afrique ou trop loin : on garde le quartier à Lomé.
 */
export function destinationLivraison(arrivee: string, personne: PositionAfrique): LatLng {
  const quartier = lieuVersPoint(arrivee);
  if (!personne.precis) return quartier;
  if (distanceMetres(personne, quartier) < 25_000) return { lat: personne.lat, lng: personne.lng };
  return quartier;
}

export function lirePosition(): PositionAfrique {
  return courante;
}

export function ecouterPosition(cb: () => void): () => void {
  auditeurs.add(cb);
  return () => auditeurs.delete(cb);
}

function publier(p: PositionAfrique) {
  courante = p;
  auditeurs.forEach((cb) => cb());
}

/** Demande le GPS à l’entrée. Ne conserve le point que s’il est en Afrique. */
export function activerLocalisation(): Promise<PositionAfrique> {
  if (demande) return demande;
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    publier({ ...LOME, precis: false });
    demande = Promise.resolve(courante);
    return demande;
  }
  demande = new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        publier(dansAfrique(lat, lng) ? { lat, lng, precis: true } : { ...LOME, precis: false });
        resolve(courante);
      },
      () => {
        publier({ ...LOME, precis: false });
        resolve(courante);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30_000 },
    );
  });
  return demande;
}

/** Moto ou voiture, stable pour un dossier — pas de flotte réelle. */
export function vehiculeLivraison(dossierId: string): 'moto' | 'voiture' {
  let n = 0;
  for (let i = 0; i < dossierId.length; i++) n = (n + dossierId.charCodeAt(i) * (i + 1)) % 997;
  return n % 2 === 0 ? 'moto' : 'voiture';
}
