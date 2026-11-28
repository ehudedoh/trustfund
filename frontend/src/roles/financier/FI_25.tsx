// FI-25 · Notifications · iOS — généré depuis Figma (nœud 148:3156), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcBell from '../../assets/figma/pwa-v2-ic-bell-ff83d07f.svg';
import imgDotWrap from '../../assets/figma/dot-wrap-56f57434.svg';
import imgPwaV2IcHouse from '../../assets/figma/pwa-v2-ic-house-52b4e8cd.svg';
import imgPwaV2IcClipboardMuted from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-e259bc59.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { BoutonAlertes } from '../../components/ui/BoutonAlertes';
import { EtatVide } from '../../components/ui/EtatVide';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import type { NotificationLocale } from '../../data/types';
import { notificationsService } from '../../services/historique';
import { cibleNotif, quandNotif } from '../../services/notifs';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi25NotificationsIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const liste = etat.notifications.filter((n) => n.compteId === compte?.id).sort((a, b) => b.date.localeCompare(a.date));
  const ouvrir = (n: NotificationLocale) => {
    notificationsService.marquerLue(n.id);
    if (n.dossierId) courantService.ouvrirDossier(n.dossierId);
    navigate(cibleNotif('financier', n));
  };
  // le clic de ligne (ci-dessus) remplace le lien fixe du prototype
  useActions({ '148:3176': () => undefined });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="148:3156" data-name="FI-25 · Notifications · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="148:3157" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I148:3157;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I148:3157;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I148:3157;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="148:3161" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="148:3162" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="148:3163" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:3182" data-name="Logo">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:3182;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I164:3182;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:3169">
              TrustFund
            </p>
          </div>
          <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="148:3170" data-name="Notif">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="148:3171" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="148:3172" data-name="PWA v2 / ic / bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
              </div>
            </div>
          </div>
        </div>
        <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:3175">
          Notifications
        </p>
        <BoutonAlertes />
        {liste.length === 0 && (<EtatVide titre="Aucune notification pour l’instant" texte="Les demandes à examiner et les preuves livrées vous seront signalées ici." bouton="Voir les demandes" onClick={() => navigate('/financier/fi-19')} />)}
{liste.map((it) => (<div key={it.id} onClick={() => ouvrir(it)} role="button" style={{ cursor: 'pointer' }} className="bg-[var(--color\/surface,white)] content-stretch flex gap-[10px] h-[100px] items-start p-[14px] relative rounded-[20px] shrink-0 w-[345px]" data-node-id="148:3176" data-name="Notification / Vignette · provisoire">
          <div className="relative shrink-0 size-[28px]" data-node-id="I148:3176;141:878" data-name="Dot wrap">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDotWrap} />
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="I148:3176;141:880" data-name="Body">
            <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="I148:3176;141:881">
              {it.titre}
            </p>
            <p className="font-sans font-normal min-w-full relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="I148:3176;141:882">
              {it.message}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/brand,#6d28d9)] whitespace-nowrap" data-node-id="I148:3176;141:883">
            {quandNotif(it)}
          </p>
        </div>))}
        
        
        
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center overflow-clip pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="148:3204" data-name="Tab bar Financier · Accueil">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-[361px]" data-node-id="239:11398" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="148:3205" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:3206" data-name="PWA v2 / ic / house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="148:3208">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:3209" data-name="Tab · Transactions">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:3210" data-name="PWA v2 / ic / clipboard-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboardMuted} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="148:3213" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="148:3214" data-name="Centre">
              <div className="overflow-clip relative shrink-0 size-[24px]" data-node-id="148:3215" data-name="PWA v2 / ic / plus-blanc">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPlusBlanc} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:3217" data-name="Tab · Rapports">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:3218" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:3221" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:3222" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
