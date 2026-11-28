import { useEffect, useState } from 'react';
import { useSessionApp } from '../../app/sessionContext';
import { contactService, echangeClos } from '../../services/contact';

export interface CibleContact {
  fil: string;
  dossierId?: string;
  moiId: string;
  autreId?: string;
  autreNom: string;
  mode: 'sms' | 'appel';
  texteInitial?: string;
}

/** Fil de messages ou appel, entièrement dans TrustFund. */
export function ContactDansApp({ cible, onFermer }: { cible: CibleContact; onFermer: () => void }) {
  const { etat } = useSessionApp();
  const clos = echangeClos(etat, cible.dossierId);
  const messages = contactService.fil(etat, cible.fil).filter((x) => x.type === 'sms');
  const [texte, setTexte] = useState(cible.texteInitial ?? '');
  const [erreur, setErreur] = useState(clos ? 'La livraison est terminée. Les appels et les SMS sont clos.' : '');
  const [appelId, setAppelId] = useState<string | null>(null);
  const [secondes, setSecondes] = useState(0);

  useEffect(() => {
    if (!appelId) return;
    const id = window.setInterval(() => setSecondes((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [appelId]);

  const envoyer = () => {
    const r = contactService.envoyerSms({
      fil: cible.fil,
      dossierId: cible.dossierId,
      deId: cible.moiId,
      versId: cible.autreId,
      texte,
    });
    if (!r.ok) {
      setErreur(r.erreur);
      return;
    }
    setTexte('');
    setErreur('');
  };

  const decrocher = () => {
    const r = contactService.commencerAppel({
      fil: cible.fil,
      dossierId: cible.dossierId,
      deId: cible.moiId,
      versId: cible.autreId,
    });
    if (!r.ok) {
      setErreur(r.erreur);
      return;
    }
    setAppelId(r.id);
    setSecondes(0);
  };

  const raccrocher = () => {
    if (appelId) contactService.terminerAppel(appelId);
    onFermer();
  };

  const horloge = `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;

  return (
    <div className="absolute inset-0 z-30 flex items-end bg-black/40" role="dialog" aria-label={cible.mode === 'appel' ? 'Appel' : 'Messages'}>
      <div className="flex max-h-[86%] w-full flex-col rounded-t-[28px] bg-white px-[16px] pb-[20px] pt-[12px] shadow-[0px_-8px_24px_rgba(28,25,23,0.12)]">
        <div className="mx-auto mb-[12px] h-[4px] w-[40px] rounded-full bg-[#E7E5E4]" />
        <div className="mb-[12px] flex items-center justify-between gap-[12px]">
          <div className="min-w-0">
            <p className="font-logo text-[18px] font-bold text-[#111827]">{cible.mode === 'appel' ? 'Appel' : 'Message'}</p>
            <p className="truncate text-[13px] text-[#78716C]">{cible.autreNom} · dans l’application</p>
          </div>
          <button type="button" onClick={appelId ? raccrocher : onFermer} className="text-[13px] font-semibold text-[#6D28D9]">
            Fermer
          </button>
        </div>

        {cible.mode === 'appel' ? (
          <div className="flex flex-col items-center py-[28px] text-center">
            <span className="flex size-[72px] items-center justify-center rounded-full bg-[#111827] text-white">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.35 1.9.66 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.31 1.84.53 2.8.66A2 2 0 0 1 22 16.92Z" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            <p className="mt-[16px] font-logo text-[20px] font-bold text-[#111827]">{cible.autreNom}</p>
            <p className="mt-[4px] text-[13px] text-[#78716C]">{appelId ? `En ligne · ${horloge}` : 'L’appel reste dans TrustFund'}</p>
            {erreur && <p className="mt-[8px] text-[13px] text-[#B91C1C]">{erreur}</p>}
            {appelId ? (
              <button type="button" onClick={raccrocher} className="mt-[20px] flex h-[48px] w-full items-center justify-center rounded-full bg-[#B91C1C] text-[14px] font-semibold text-white">
                Raccrocher
              </button>
            ) : (
              <button type="button" onClick={decrocher} disabled={clos} className="mt-[20px] flex h-[48px] w-full items-center justify-center rounded-full bg-[#111827] text-[14px] font-semibold text-white disabled:opacity-40">
                Appeler
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex min-h-[180px] flex-1 flex-col gap-[8px] overflow-y-auto pb-[8px]">
              {messages.length === 0 && <p className="py-[24px] text-center text-[13px] text-[#78716C]">Aucun message. Écrivez ici, pas par SMS du téléphone.</p>}
              {messages.map((m) => {
                const mien = m.deId === cible.moiId;
                return (
                  <p key={m.id} className={`max-w-[85%] rounded-[16px] px-[12px] py-[8px] text-[13px] leading-[1.4] ${mien ? 'self-end bg-[#6D28D9] text-white' : 'self-start bg-[#F5F5F4] text-[#111827]'}`}>
                    {m.texte}
                  </p>
                );
              })}
            </div>
            {erreur && <p className="pb-[6px] text-[12px] text-[#B91C1C]">{erreur}</p>}
            <form
              className="flex items-center gap-[8px]"
              onSubmit={(e) => {
                e.preventDefault();
                envoyer();
              }}
            >
              <input
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                disabled={clos}
                placeholder="Votre message"
                className="h-[44px] min-w-0 flex-1 rounded-full bg-[#F5F5F4] px-[16px] text-[14px] text-[#111827] outline-none"
              />
              <button type="submit" disabled={clos} className="h-[44px] shrink-0 rounded-full bg-[#111827] px-[16px] text-[13px] font-semibold text-white disabled:opacity-40">
                Envoyer
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
