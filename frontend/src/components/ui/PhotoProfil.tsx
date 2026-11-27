import { useEffect, useState } from 'react';
import { idbLire } from '../../services/idb';

/**
 * Photo de profil posée DANS le cercle d'avatar Figma existant (qui garde sa taille, sa forme et ses initiales
 * en dessous). Sans photo, rien n'est affiché : les initiales Figma restent visibles.
 */
export function PhotoProfil({ photoId }: { photoId?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let lien: string | null = null;
    let actif = true;
    if (photoId) {
      idbLire(photoId).then((f) => {
        if (!actif || !f) return;
        lien = URL.createObjectURL(f.blob);
        setUrl(lien);
      });
    } else setUrl(null);
    return () => {
      actif = false;
      if (lien) URL.revokeObjectURL(lien);
    };
  }, [photoId]);
  if (!url) return null;
  return <img alt="" src={url} className="absolute inset-0 size-full object-cover" style={{ borderRadius: 'inherit' }} />;
}
