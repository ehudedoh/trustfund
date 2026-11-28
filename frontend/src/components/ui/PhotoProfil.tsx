import { useEffect, useState } from 'react';
import { idbLire } from '../../services/idb';

/**
 * Photo de profil posée dans le cercle d'avatar. Une fois la photo chargée, elle couvre le prénom et le nom.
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
  return <img alt="" src={url} className="absolute inset-0 z-10 size-full object-cover" style={{ borderRadius: 'inherit' }} />;
}
