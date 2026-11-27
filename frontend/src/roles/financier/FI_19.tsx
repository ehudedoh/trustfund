// FI-19 · Transactions · iOS — généré depuis Figma (nœud 148:2780), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcBell from '../../assets/figma/pwa-v2-ic-bell-ff83d07f.svg';
import imgPwaV2IcHouseMuted from '../../assets/figma/pwa-v2-ic-house-muted-4782ff01.svg';
import imgPwaV2IcClipboard from '../../assets/figma/pwa-v2-ic-clipboard-2810c326.svg';
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-e259bc59.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useNavigate } from 'react-router-dom';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { useEffect } from 'react';
import { lignesTransactions } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi19TransactionsIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const lignes = compte ? lignesTransactions(etat, compte.id) : [];
  useEffect(() => {
    if (lignes.length === 0) navigate('/financier/fi-19b', { replace: true });
  }, [lignes.length, navigate]);
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="148:2780" data-name="FI-19 · Transactions · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="148:2781" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I148:2781;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I148:2781;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I148:2781;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px pb-[16px] pt-[8px] px-[20px] overflow-x-clip overflow-y-auto relative w-full" data-node-id="148:2785" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="148:2786" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="148:2787" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:3152" data-name="Logo">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:3152;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I164:3152;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2793">
              TrustFund
            </p>
          </div>
          <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="148:2794" data-name="Notif">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="148:2795" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="148:2796" data-name="PWA v2 / ic / bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
              </div>
            </div>
          </div>
        </div>
        <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2799">
          Transactions
        </p>
        <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="148:2800">
          {`Tous les mouvements du ${compte?.structure ?? ''}, avec lien Solana.`}
        </p>
        {lignes.map((it) => (it.nature === 'sortie' ? (<div key={it.id} onClick={() => it.ref && courantService.ouvrirTx(it.ref)} className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="148:2801" data-name="Ligne · Décaissement  ·  TF-2026-0142">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative whitespace-pre" data-node-id="148:2802" data-name="Frame">
            <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="148:2803">{it.titre}</p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="148:2804">{it.detail}</p>
          </div>
          <p className="font-sans font-bold relative shrink-0 text-[13px] text-[color:var(--color\/danger,#b91c1c)] whitespace-nowrap" data-node-id="148:2805">
            {it.montant}
          </p>
        </div>) : it.nature === 'entree' ? (<div key={it.id} onClick={() => it.ref && courantService.ouvrirTx(it.ref)} className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="148:2806" data-name="Ligne · Dépôt en séquestre">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="148:2807" data-name="Frame">
            <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2808">
              {it.titre}
            </p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-pre" data-node-id="148:2809">{it.detail}</p>
          </div>
          <p className="font-sans font-bold relative shrink-0 text-[13px] text-[color:var(--color\/brand,#6d28d9)] whitespace-nowrap" data-node-id="148:2810">
            {it.montant}
          </p>
        </div>) : (<div key={it.id} onClick={() => it.ref && courantService.ouvrirTx(it.ref)} className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="148:2816" data-name="Ligne · Engagement  ·  Programme maraîcher">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="148:2817" data-name="Frame">
            <p className="font-sans font-semibold min-w-full relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-[min-content] whitespace-pre-wrap" data-node-id="148:2818">{it.titre}</p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-pre" data-node-id="148:2819">{it.detail}</p>
          </div>
          <p className="font-sans font-bold relative shrink-0 text-[13px] text-[color:var(--role\/primary,#6d28d9)] whitespace-nowrap" data-node-id="148:2820">
            {it.montant}
          </p>
        </div>)))}
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center overflow-clip pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="148:2821" data-name="Tab bar Financier · Transactions">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-[361px]" data-node-id="239:11396" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2822" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2823" data-name="PWA v2 / ic / house-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouseMuted} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="148:2826" data-name="Tab · Transactions">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2827" data-name="PWA v2 / ic / clipboard">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboard} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="148:2829">
              <p className="lh-auto">Transactions</p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="148:2830" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="148:2831" data-name="Centre">
              <div className="overflow-clip relative shrink-0 size-[24px]" data-node-id="148:2832" data-name="PWA v2 / ic / plus-blanc">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPlusBlanc} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2834" data-name="Tab · Rapports">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2835" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2838" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2839" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
