import { useEffect, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';

/**
 * Appareil photo dans l'écran : la photo se prend avec la caméra avant.
 * L'ouverture demande d'abord à l'utilisateur de l'activer (geste requis par le navigateur).
 */
type Face = 'user' | 'environment';
type Etat = 'invite' | 'attente' | 'actif' | 'refus' | 'absente' | 'erreur';

function arreter(fluxActuel: MediaStream | null) {
  fluxActuel?.getTracks().forEach((piste) => piste.stop());
}

async function ouvrirFlux(cible: Face): Promise<MediaStream> {
  const demande = (video: MediaTrackConstraints) => navigator.mediaDevices.getUserMedia({ audio: false, video });
  try {
    return await demande({ facingMode: { exact: cible } });
  } catch (e) {
    const nom = e instanceof DOMException ? e.name : '';
    if (nom !== 'OverconstrainedError') throw e;
    return demande({ facingMode: cible });
  }
}

export function useCamera(surPhoto: (photo: File) => void): { ouvrir: () => void; champ: ReactElement | null } {
  const rappel = useRef(surPhoto);
  rappel.current = surPhoto;
  const videoRef = useRef<HTMLVideoElement>(null);
  const fluxRef = useRef<MediaStream | null>(null);
  const prise = useRef(false);
  const [ouvert, setOuvert] = useState(false);
  const [face, setFace] = useState<Face>('user');
  const [etat, setEtat] = useState<Etat>('invite');
  const [flux, setFlux] = useState<MediaStream | null>(null);
  const [note, setNote] = useState('');
  const fermerRef = useRef<() => void>(() => undefined);

  function fermer() {
    arreter(fluxRef.current);
    fluxRef.current = null;
    prise.current = false;
    setFlux(null);
    setOuvert(false);
    setFace('user');
    setEtat('invite');
    setNote('');
  }
  fermerRef.current = fermer;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = flux;
    if (flux) void video.play().catch(() => undefined);
    return () => {
      video.srcObject = null;
    };
  }, [flux, ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fermerRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ouvert]);

  useEffect(() => () => arreter(fluxRef.current), []);

  async function activer(cible: Face) {
    setNote('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setEtat('erreur');
      return;
    }
    setEtat('attente');
    try {
      const suivant = await ouvrirFlux(cible);
      const mode = suivant.getVideoTracks()[0]?.getSettings().facingMode;
      if (cible === 'user' && mode === 'environment') {
        arreter(suivant);
        throw new DOMException('Caméra avant absente', 'NotFoundError');
      }
      arreter(fluxRef.current);
      fluxRef.current = suivant;
      setFlux(suivant);
      setFace(cible);
      setEtat('actif');
    } catch (e) {
      const nom = e instanceof DOMException ? e.name : '';
      const bloque = nom === 'NotAllowedError' || nom === 'PermissionDeniedError' || nom === 'SecurityError';
      const absente = nom === 'NotFoundError' || nom === 'OverconstrainedError' || nom === 'DevicesNotFoundError';
      if (fluxRef.current && fluxRef.current.getTracks().some((piste) => piste.readyState === 'live')) {
        setEtat('actif');
        setNote(cible === 'user' ? 'La caméra avant ne répond pas.' : 'La caméra arrière ne répond pas.');
        return;
      }
      setFace(cible);
      setEtat(bloque ? 'refus' : absente ? 'absente' : 'erreur');
    }
  }

  function prendre() {
    if (etat !== 'actif') {
      void activer('user');
      return;
    }
    const video = videoRef.current;
    if (prise.current || !video?.videoWidth) return;
    prise.current = true;
    const toile = document.createElement('canvas');
    toile.width = video.videoWidth;
    toile.height = video.videoHeight;
    const ctx = toile.getContext('2d');
    if (!ctx) {
      prise.current = false;
      return;
    }
    if (face === 'user') {
      ctx.translate(toile.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);
    toile.toBlob((blob) => {
      prise.current = false;
      if (!blob) return;
      const photo = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
      fermer();
      rappel.current(photo);
    }, 'image/jpeg', 0.92);
  }

  const hote = ouvert ? document.querySelector('.tf-cadre') : null;
  const avant = face === 'user';
  const champ = ouvert && hote
    ? createPortal(
        <div
          className="absolute inset-0 z-50 flex flex-col bg-[#e8e8e8]"
          role="dialog"
          aria-modal="true"
          aria-label="Photo"
          data-camera-overlay="1"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <div className="flex h-[64px] shrink-0 items-center px-4">
            <button
              type="button"
              aria-label="Fermer"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#dcdcdc]"
              onClick={fermer}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M1 1l12 12M13 1L1 13" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
            <p className="flex-1 pr-9 text-center font-sans text-[17px] font-semibold text-[#111827]">Photo</p>
          </div>
          <div className="relative mx-3 mb-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 size-full object-cover"
              style={avant && etat === 'actif' ? { transform: 'scaleX(-1)' } : undefined}
            />
            {etat !== 'actif' && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 px-8 pb-28 text-center">
                <p className="font-logo text-[22px] font-bold leading-[28px] text-white">
                  {etat === 'refus'
                    ? 'Caméra avant bloquée'
                    : etat === 'absente'
                      ? avant
                        ? 'Caméra avant introuvable'
                        : 'Caméra arrière introuvable'
                      : etat === 'erreur'
                        ? 'Caméra indisponible'
                        : 'Activez votre caméra avant'}
                </p>
                <p className="font-sans text-[14px] font-normal leading-[20px] text-white/80">
                  {etat === 'refus'
                    ? 'Autorisez la caméra avant dans les réglages du navigateur, puis réessayez.'
                    : etat === 'absente'
                      ? avant
                        ? 'Aucune caméra avant n’est disponible sur cet appareil.'
                        : 'Aucune caméra arrière n’est disponible sur cet appareil.'
                      : etat === 'erreur'
                        ? 'Ce navigateur ne donne pas accès à la caméra avant.'
                        : etat === 'attente'
                          ? 'Autorisez l’accès quand le navigateur le demande.'
                          : 'La photo se prend avec la caméra avant du téléphone.'}
                </p>
                {etat !== 'attente' && (
                  <button
                    type="button"
                    className="mt-1 h-12 cursor-pointer rounded-full bg-[#6d28d9] px-6 font-sans text-[16px] font-medium text-white"
                    onClick={() => void activer(avant ? 'user' : face)}
                  >
                    {etat === 'invite' ? 'Activer la caméra avant' : 'Réessayer'}
                  </button>
                )}
                {etat === 'absente' && avant && (
                  <button
                    type="button"
                    className="cursor-pointer font-sans text-[14px] font-medium text-white/90 underline"
                    onClick={() => void activer('environment')}
                  >
                    Utiliser la caméra arrière
                  </button>
                )}
              </div>
            )}
            {note && etat === 'actif' && (
              <p className="absolute inset-x-0 top-4 z-10 text-center font-sans text-[13px] text-white">{note}</p>
            )}
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center pb-8">
              {etat === 'actif' && (
                <button
                  type="button"
                  aria-label={avant ? 'Passer à la caméra arrière' : 'Passer à la caméra avant'}
                  className="absolute left-8 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/15"
                  onClick={() => void activer(avant ? 'environment' : 'user')}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M7 7H4v4M17 17h3v-4M4.5 13a8 8 0 0 0 13.5 3.5L20 14M19.5 11A8 8 0 0 0 6 7.5L4 10"
                      fill="none"
                      stroke="white"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
              <button
                type="button"
                aria-label="Prendre la photo"
                disabled={etat === 'attente'}
                className="size-[72px] cursor-pointer rounded-full border-4 border-white bg-white disabled:opacity-40"
                onClick={prendre}
              />
            </div>
          </div>
        </div>,
        hote,
      )
    : null;

  return {
    ouvrir: () => {
      setFace('user');
      setEtat('invite');
      setNote('');
      setOuvert(true);
    },
    champ,
  };
}
