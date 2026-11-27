import { ETAT_INITIAL, type EtatLocal } from '../data/types';

const CLE = 'trustfund.etat.v1';

export function lireEtat(): EtatLocal {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return structuredClone(ETAT_INITIAL);
    const lu = JSON.parse(brut) as EtatLocal;
    return { ...structuredClone(ETAT_INITIAL), ...lu };
  } catch {
    return structuredClone(ETAT_INITIAL);
  }
}

export function ecrireEtat(etat: EtatLocal): void {
  localStorage.setItem(CLE, JSON.stringify(etat));
}

export function mettreAJourEtat(fn: (e: EtatLocal) => EtatLocal): EtatLocal {
  const suivant = fn(lireEtat());
  ecrireEtat(suivant);
  window.dispatchEvent(new CustomEvent('tf-etat'));
  return suivant;
}

export function reinitialiserEtat(): void {
  localStorage.removeItem(CLE);
  window.dispatchEvent(new CustomEvent('tf-etat'));
}

export function ecouterEtat(cb: () => void): () => void {
  const h = () => cb();
  window.addEventListener('tf-etat', h);
  window.addEventListener('storage', h);
  return () => {
    window.removeEventListener('tf-etat', h);
    window.removeEventListener('storage', h);
  };
}
