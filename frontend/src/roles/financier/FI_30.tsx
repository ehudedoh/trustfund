// FI-30 · Profil — même layout que B-41 (identité, menus, déconnexion).
import { useState, type ReactNode } from 'react';
import imgIcHouse from '../../assets/figma/pwa-v2-ic-house-muted-4782ff01.svg';
import imgIcClipboard from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgIcPlus from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgIcWallet from '../../assets/figma/pwa-v2-ic-wallet-e259bc59.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import imgIcBell from '../../assets/figma/ic-bell-63f39822.svg';
import imgIcLock from '../../assets/figma/ic-lock-a2deb2fe.svg';
import imgIcFolderOn from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgShield from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import imgSparkle from '../../assets/figma/v2-icon-sparkle-59f889d7.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { sessionService } from '../../services/session';
import { PhotoProfil } from '../../components/ui/PhotoProfil';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { afficherTel, initiales } from '../../services/format';
import { dossiersPourRecap, fondsFinancier } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || 'content-stretch flex h-[28px] items-center justify-center relative w-full'} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-[#9CA3AF]">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LigneMenu({
  icone,
  label,
  detail,
  onClick,
  trailing,
}: {
  icone: string;
  label: string;
  detail?: string;
  onClick?: () => void;
  trailing?: ReactNode;
}) {
  const corps = (
    <>
      <div className="flex size-[36px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[var(--role\/soft,#ede7fb)]">
        <img alt="" src={icone} className="size-[18px]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-[color:var(--color\/text,#111827)]">{label}</p>
        {detail && <p className="truncate text-[12px] text-[color:var(--color\/text-muted,#4b5563)]">{detail}</p>}
      </div>
      {trailing ?? <Chevron />}
    </>
  );
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-[12px] px-[16px] py-[12px] text-left transition-colors active:bg-[#F9FAFB]"
      >
        {corps}
      </button>
    );
  }
  return <div className="flex w-full items-center gap-[12px] px-[16px] py-[12px]">{corps}</div>;
}

function Separateur() {
  return <div className="mx-[16px] h-px bg-[var(--color\/border,#e5e7eb)]" />;
}

export default function Fi30MonCompteFinancierIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const fonds = compte ? fondsFinancier(etat, compte) : undefined;
  const nbRecap = compte ? dossiersPourRecap(etat, compte.id).length : 0;
  const [biometrie, setBiometrie] = useState(true);
  const ini = initiales(compte?.prenom ?? '', compte?.nom ?? '');
  const tel = compte?.telephone ? afficherTel(compte.telephone) : '';
  const nomAffiche = compte ? `${compte.prenom} ${compte.nom}`.trim() || compte.structure || 'Compte' : 'Compte';
  const sousTitre = [compte?.structure, tel].filter(Boolean).join(' · ') || 'Financier';

  const quitter = () => {
    sessionService.deconnexion();
    navigate('/compte/financier/fi-16', { replace: true });
  };

  useActions({
    'name:Se déconnecter': quitter,
    '200:9174': quitter,
    '200:9160': () => navigate('/financier/compte/informations'),
  });

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="200:9078" data-name="FI-30 · Profil · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-full" data-node-id="200:9079" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre">{`5G  ●●●●`}</p>
      </div>

      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-stretch min-h-px overflow-x-hidden overflow-y-auto pb-[24px] pt-[8px] px-[20px] relative w-full">
        <div className="flex flex-col gap-[8px]" data-name="Zone haute · Repères">
          <LogoMarque size={28} />
          <p className="font-logo text-[26px] font-bold leading-[32px] text-[color:var(--color\/text,#111827)]">Profil</p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/financier/compte/informations')}
          className="flex w-full items-center gap-[12px] rounded-[20px] bg-[var(--color\/surface,white)] px-[16px] py-[14px] text-left shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] transition-transform active:scale-[0.99]"
          data-node-id="200:9160"
          data-name="Carte · Identité"
        >
          <div className="relative flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--role\/soft,#ede7fb)]">
            <PhotoProfil photoId={compte?.photoProfilId} />
            {!compte?.photoProfilId && (
              <span className="text-[15px] font-semibold text-[var(--role\/primary,#6d28d9)]">{ini}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-logo text-[16px] font-bold leading-[22px] text-[color:var(--color\/text,#111827)]">
              {nomAffiche}
            </p>
            <p className="mt-[2px] truncate text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
              {sousTitre}
            </p>
          </div>
          <Chevron />
        </button>

        {nbRecap > 0 ? (
          <button
            type="button"
            onClick={() => navigate('/financier/recap')}
            className="flex w-full items-center gap-[12px] rounded-[20px] bg-[#0F0A1A] px-[16px] py-[14px] text-left shadow-[0px_8px_20px_0px_rgba(15,10,26,0.18)] transition-transform active:scale-[0.99]"
          >
            <div className="flex size-[40px] shrink-0 items-center justify-center rounded-[12px] bg-white/10">
              <img alt="" src={imgSparkle} className="size-[18px] brightness-0 invert" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold leading-[20px] text-white">Récapitulatif</p>
              <p className="mt-[2px] truncate text-[12px] leading-[16px] text-white/70">
                {nbRecap} livraison{nbRecap > 1 ? 's' : ''} · versements, preuves, échanges
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[var(--role\/primary,#6d28d9)] px-[12px] py-[6px] text-[12px] font-semibold text-white">
              Voir ›
            </span>
          </button>
        ) : (
          <div className="flex w-full items-center gap-[12px] rounded-[20px] bg-[#0F0A1A] px-[16px] py-[14px] shadow-[0px_8px_20px_0px_rgba(15,10,26,0.18)]">
            <div className="flex size-[40px] shrink-0 items-center justify-center rounded-[12px] bg-white/10">
              <img alt="" src={imgSparkle} className="size-[18px] brightness-0 invert" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold leading-[20px] text-white">Coffre sécurisé</p>
              <p className="mt-[2px] text-[12px] leading-[16px] text-white/70">
                {fonds?.ligne?.split('·')[0]?.trim() || 'Fonds, dossiers et preuves protégés.'}
              </p>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-[20px] bg-[var(--color\/surface,white)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <LigneMenu
            icone={imgIcFolderOn}
            label="Dossiers & historique"
            detail="Demandé, validé, payé, livré"
            onClick={() => navigate('/financier/fi-29')}
          />
          <Separateur />
          <LigneMenu
            icone={imgIcBell}
            label="Notifications"
            onClick={() => navigate('/financier/fi-25')}
          />
          <Separateur />
          <LigneMenu
            icone={imgIcLock}
            label="Code PIN"
            detail="Changer le code d’accès"
            onClick={() => navigate('/financier/compte/pin')}
          />
          <Separateur />
          <LigneMenu
            icone={imgIcLock}
            label="Empreinte / Face ID"
            trailing={
              <button
                type="button"
                role="switch"
                aria-checked={biometrie}
                onClick={(e) => {
                  e.stopPropagation();
                  setBiometrie((v) => !v);
                }}
                className={`relative h-[28px] w-[48px] shrink-0 rounded-full transition-colors ${
                  biometrie ? 'bg-[#22C55E]' : 'bg-[#D1D5DB]'
                }`}
              >
                <span
                  className={`absolute top-[3px] size-[22px] rounded-full bg-white shadow transition-transform ${
                    biometrie ? 'left-[23px]' : 'left-[3px]'
                  }`}
                />
              </button>
            }
          />
        </div>

        <div className="overflow-hidden rounded-[20px] bg-[var(--color\/surface,white)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <LigneMenu
            icone={imgShield}
            label="Confidentialité"
            onClick={() => navigate('/financier/compte/confidentialite')}
          />
          <Separateur />
          <LigneMenu
            icone={imgSparkle}
            label="Aide & support"
            onClick={() => navigate('/financier/fi-25')}
          />
          <Separateur />
          <LigneMenu
            icone={imgIcUser}
            label="Langue"
            trailing={
              <span className="flex items-center gap-[6px] text-[13px] font-medium text-[color:var(--color\/text-muted,#4b5563)]">
                Français
                <Chevron />
              </span>
            }
          />
        </div>

        <div className="pt-[4px]" data-name="Zone basse · Actions">
          <button
            type="button"
            onClick={quitter}
            className="flex h-[52px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white px-[24px] text-[16px] font-medium text-[var(--color\/brand,#6d28d9)]"
            data-node-id="200:9174"
            data-name="Se déconnecter"
          >
            Se déconnecter
          </button>
        </div>
      </div>

      <div className="content-stretch flex h-[68px] w-full items-end justify-center pb-[4px] px-[20px] relative shrink-0" data-node-id="200:9140" data-name="Tab bar Financier · Profil">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] w-full max-w-full items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-name="Tab · Transactions">
            <div className="relative shrink-0 size-[20px]">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcClipboard} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]">
              <div className="relative shrink-0 size-[24px]">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-name="Tab · Rapports">
            <div className="relative shrink-0 size-[20px]">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcWallet} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]">
              <img alt="" className="absolute block inset-0 max-w-none size-full brightness-0 invert" src={imgIcUser} />
            </div>
            <div className="flex flex-col font-sans font-semibold justify-center leading-[0] text-[12px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap">
              <p className="lh-auto">Profil</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] w-full items-center justify-center relative shrink-0" />
    </div>
  );
}
