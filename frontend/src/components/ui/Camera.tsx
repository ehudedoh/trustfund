import { useRef, type ReactElement } from 'react';

/**
 * Appareil photo du téléphone uniquement (attribut capture) : pas de choix dans la galerie sur mobile.
 * Renvoie le champ caché à poser dans l'écran et la fonction qui ouvre l'appareil.
 */
export function useCamera(surPhoto: (photo: File) => void): { ouvrir: () => void; champ: ReactElement } {
  const ref = useRef<HTMLInputElement>(null);
  const champ = (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture="environment"
      hidden
      data-camera="1"
      onChange={(e) => {
        const f = e.target.files?.[0];
        if (f) surPhoto(f);
        e.target.value = '';
      }}
    />
  );
  return { ouvrir: () => ref.current?.click(), champ };
}
