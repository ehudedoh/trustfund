import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSessionApp } from '../../app/sessionContext';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { courantService } from '../../services/courant';
import { preuvesService } from '../../services/preuves';
import { dossiersPourRecap, recapDossier } from '../../services/vues';

/** Le financier voit tout le récit. Bénéficiaire et fournisseur, une fois livré, ne voient plus la carte. */
export default function RecapLivraison() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const liste = compte ? dossiersPourRecap(etat, compte.id) : [];
  const [ouvert, setOuvert] = useState<string | undefined>(() => {
    const id = courantService.dossier();
    return id && liste.some((d) => d.id === id) ? id : undefined;
  });
  const [erreurPhoto, setErreurPhoto] = useState('');
  const recap = ouvert ? recapDossier(etat, ouvert) : undefined;

  const voirPhoto = async (id: string) => {
    setErreurPhoto('');
    const url = await preuvesService.url(id);
    if (!url) {
      setErreurPhoto('Photo indisponible sur cet appareil.');
      return;
    }
    window.open(url, '_blank');
  };

  return (
    <div className="relative flex size-full flex-col bg-[var(--role\/page-bg,#f4f0fa)]">
      <div className="tf-statusbar h-[62px] w-full shrink-0" />
      <div className="flex min-h-0 flex-1 flex-col gap-[12px] overflow-y-auto px-[20px] pb-[24px]">
        <div className="flex items-center justify-between">
          <LogoMarque size={28} />
          <button
            type="button"
            onClick={() => (recap ? setOuvert(undefined) : navigate('/financier/fi-18'))}
            className="text-[13px] font-semibold text-[var(--role\/primary,#6d28d9)]"
          >
            {recap ? 'Toutes les livraisons' : 'Accueil'}
          </button>
        </div>
        <p className="font-logo text-[26px] font-bold leading-[32px] text-[#111827]">
          {recap ? recap.objet : 'Récapitulatif'}
        </p>
        <p className="text-[13px] leading-[18px] text-[#4b5563]">
          {recap
            ? `${recap.id} · ${recap.beneficiaire} · ${recap.fournisseur}`
            : 'Tout ce qui s’est passé : versements, livraison, preuves, messages et appels.'}
        </p>

        {!recap && liste.length === 0 && (
          <p className="rounded-[20px] bg-white px-[16px] py-[20px] text-[13px] text-[#4b5563] shadow-[0px_4px_16px_rgba(0,0,0,0.05)]">
            Aucune livraison à récapituler pour l’instant.
          </p>
        )}

        {!recap && liste.map((d) => {
          const fait = d.etape === 'livre' || d.etape === 'cloture';
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                courantService.ouvrirDossier(d.id);
                setOuvert(d.id);
              }}
              className="flex w-full items-center gap-[12px] rounded-[20px] bg-white px-[16px] py-[14px] text-left shadow-[0px_4px_16px_rgba(0,0,0,0.05)]"
            >
              <span className={`flex size-[36px] shrink-0 items-center justify-center rounded-full text-white ${fait ? 'bg-[#22C93A]' : 'bg-[#6D28D9]'}`} aria-hidden>
                {fait ? '✓' : '·'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-[#111827]">{d.objet}</span>
                <span className="block truncate text-[12px] text-[#6b7280]">{d.id} · {fait ? 'Livraison faite' : 'En cours'}</span>
              </span>
            </button>
          );
        })}

        {recap && (
          <>
            <div className="rounded-[24px] bg-white p-[16px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)]">
              <div className="flex items-center gap-[12px]">
                <span className={`flex size-[44px] items-center justify-center rounded-full text-[18px] text-white ${recap.fait ? 'bg-[#22C93A]' : 'bg-[#6D28D9]'}`} aria-hidden>
                  {recap.fait ? '✓' : '·'}
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] uppercase tracking-[0.06em] text-[#9CA3AF]">{recap.etape}</p>
                  <p className="font-logo text-[22px] font-bold text-[#111827]">{recap.montant}</p>
                </div>
              </div>
              <p className="mt-[12px] text-[13px] text-[#4b5563]">Livraison à {recap.lieu}</p>
              <p className="text-[13px] text-[#4b5563]">{recap.beneficiaire} · {recap.fournisseur}</p>
            </div>

            <p className="font-logo text-[16px] font-bold text-[#111827]">Ce qui s’est passé</p>
            {recap.faits.map((f) => (
              <div key={f.id} className="rounded-[16px] bg-white px-[16px] py-[12px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)]">
                <p className="text-[14px] font-semibold text-[#111827]">{f.titre}</p>
                <p className="mt-[2px] text-[12px] leading-[1.4] text-[#6b7280]">{f.detail}</p>
              </div>
            ))}

            <p className="font-logo text-[16px] font-bold text-[#111827]">Preuves</p>
            {recap.preuves.length === 0 && (
              <p className="rounded-[16px] bg-white px-[16px] py-[12px] text-[13px] text-[#6b7280] shadow-[0px_4px_16px_rgba(0,0,0,0.05)]">
                Aucune photo de preuve sur ce dossier.
              </p>
            )}
            {recap.preuves.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => void voirPhoto(p.id)}
                className="rounded-[16px] bg-white px-[16px] py-[12px] text-left shadow-[0px_4px_16px_rgba(0,0,0,0.05)]"
              >
                <p className="text-[14px] font-semibold text-[#111827]">{p.titre}</p>
                <p className="mt-[2px] text-[12px] leading-[1.4] text-[#6b7280]">{p.detail}</p>
                <p className="mt-[2px] text-[11px] text-[#9CA3AF]">{p.date} · Voir la photo</p>
              </button>
            ))}
            {erreurPhoto && <p className="text-[12px] text-[#B91C1C]">{erreurPhoto}</p>}

            <p className="font-logo text-[16px] font-bold text-[#111827]">Appels et messages</p>
            {recap.echanges.length === 0 && (
              <p className="rounded-[16px] bg-white px-[16px] py-[12px] text-[13px] text-[#6b7280] shadow-[0px_4px_16px_rgba(0,0,0,0.05)]">
                Aucun appel ni message dans l’application sur ce dossier.
              </p>
            )}
            {recap.echanges.map((x) => (
              <div key={x.id} className="rounded-[16px] bg-white px-[16px] py-[12px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)]">
                <p className="text-[14px] font-semibold text-[#111827]">{x.titre}</p>
                <p className="mt-[2px] text-[12px] leading-[1.4] text-[#6b7280]">{x.detail}</p>
                <p className="mt-[2px] text-[11px] text-[#9CA3AF]">{x.date}</p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
