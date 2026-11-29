import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { lancerGoogle, preparerGoogle } from '../../services/google';
import type { ProfilGoogle } from '../../services/google';

function LogoGoogle() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z" />
    </svg>
  );
}

function Banniere({ message, onFermer }: { message: string; onFermer: () => void }) {
  const hote = document.querySelector('.tf-cadre');
  if (!hote) return null;
  return createPortal(
    <div className="tf-banniere-google" role="alert">
      <div className="flex items-start gap-[10px] rounded-[18px] bg-[#e11d48] px-[14px] py-[12px] text-white shadow-[0px_8px_24px_rgba(225,29,72,0.28)]">
        <span className="mt-[1px] flex size-[22px] shrink-0 items-center justify-center rounded-full bg-white/20 font-sans text-[13px] font-bold" aria-hidden>
          !
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[14px] font-semibold leading-[18px]">Connexion Google impossible</p>
          <p className="mt-[2px] font-sans text-[12px] font-normal leading-[16px] text-white/95">{message}</p>
        </div>
        <button
          type="button"
          className="shrink-0 font-sans text-[18px] leading-none text-white/90"
          aria-label="Fermer"
          onClick={(e) => {
            e.stopPropagation();
            onFermer();
          }}
        >
          ×
        </button>
      </div>
    </div>,
    hote,
  );
}

/** Pilule « Continuer avec Google ». Le clic ne remonte pas : il ne doit pas lancer le bouton au-dessus. */
export function BoutonGoogle({
  className,
  lie,
  onSucces,
}: {
  className?: string;
  lie?: string;
  onSucces: (profil: ProfilGoogle) => void;
}) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [attente, setAttente] = useState(false);

  useEffect(() => {
    let actif = true;
    preparerGoogle().catch((e: unknown) => {
      if (!actif) return;
      setErreur(e instanceof Error ? e.message : 'Google est injoignable. Réessayez.');
    });
    return () => {
      actif = false;
    };
  }, []);

  function cliquer(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (attente) return;
    setErreur(null);
    setAttente(true);
    lancerGoogle()
      .then((profil) => {
        onSucces(profil);
      })
      .catch((e: unknown) => {
        setErreur(e instanceof Error ? e.message : 'Un problème est survenu. Réessayez.');
      })
      .finally(() => setAttente(false));
  }

  return (
    <>
      {erreur && <Banniere message={erreur} onFermer={() => setErreur(null)} />}
      <div className={className ? `${className} w-full` : 'w-full'}>
        <button
          type="button"
          data-name="Connexion · Google"
          aria-busy={attente}
          className="flex h-[52px] w-full items-center justify-center gap-[10px] rounded-[50px] border-[1.5px] border-solid border-[var(--color\/border,#e5e7eb)] bg-[var(--color\/surface,white)] px-[24px]"
          onClick={cliquer}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <LogoGoogle />
          <span className="font-sans text-[16px] font-medium text-[color:var(--color\/text,#111827)]">
            {attente ? 'Ouverture de Google…' : 'Continuer avec Google'}
          </span>
        </button>
        {lie ? (
          <p className="mt-[8px] w-full text-center font-sans text-[12px] font-medium text-[color:var(--color\/text-muted,#4b5563)]">
            Compte Google relié · {lie}
          </p>
        ) : null}
      </div>
    </>
  );
}
