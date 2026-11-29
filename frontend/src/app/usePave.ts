import { useEffect, useState } from 'react';
import type { Actions } from './actions';

/** Pavé numérique Figma (« Touche 0 » … « Touche 9 », « Touche ⌫ ») + clavier physique. */
export function usePave(longueur: number, surComplet: (code: string) => void) {
  const [code, setCode] = useState('');

  const ajouter = (c: string) =>
    setCode((prec) => {
      if (prec.length >= longueur) return prec;
      const suivant = prec + c;
      if (suivant.length === longueur) setTimeout(() => surComplet(suivant), 120);
      return suivant;
    });
  const effacer = () => setCode((prec) => prec.slice(0, -1));

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) ajouter(e.key);
      else if (e.key === 'Backspace') effacer();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  });

  const actions: Actions = { 'name:Touche ⌫': effacer };
  for (let i = 0; i <= 9; i++) actions[`name:Touche ${i}`] = () => ajouter(String(i));
  return { code, setCode, actions };
}
