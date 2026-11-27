// FI-20 · Détail transaction · iOS — généré depuis Figma (nœud 148:2846), fichier aknR4aqtzydmr2nDoQcutR.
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
import { formatFcfa } from '../../services/format';
import { useEffect } from 'react';
import { raccourcirHash } from '../../services/format';
import { dateHeureLongue, nomFournisseur, structureDe } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi20DetailTransactionIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const mes = etat.transactions.filter((t) => t.financierId === compte?.id);
  const ref = courantService.tx();
  const tx = mes.find((t) => t.hash === ref || t.id === ref) ?? mes[0];
  const d = etat.dossiers.find((x) => x.id === tx?.dossierId);
  useEffect(() => {
    if (!tx) navigate('/financier/fi-19b', { replace: true });
  }, [tx, navigate]);
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="148:2846" data-name="FI-20 · Détail transaction · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="148:2847" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I148:2847;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I148:2847;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I148:2847;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="148:2851" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10404" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="148:2852" data-name="En-tête">
            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="148:2853" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:3157" data-name="Logo">
                <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:3157;164:9287" data-name="Logo / Icône">
                  <div className="absolute inset-[21%]" data-node-id="I164:3157;164:9287;46:130" data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                  </div>
                </div>
              </div>
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2859">
                TrustFund
              </p>
            </div>
            <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="148:2860" data-name="Notif">
              <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="148:2861" data-name="Frame">
                <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="148:2862" data-name="PWA v2 / ic / bell">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
                </div>
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2865">
            Décaissement
          </p>
          <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[36px] text-[color:var(--role\/primary,#6d28d9)] tracking-[-0.72px] whitespace-nowrap" data-node-id="148:2866">
            {tx ? formatFcfa(tx.montant) : ''}
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="148:2867">
            {tx ? `Versé au ${nomFournisseur(etat, d) || 'fournisseur'} pour ${tx.dossierId}.` : ''}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:10405" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="148:2868" data-name="Ligne · Dossier">
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="148:2869" data-name="Frame">
              <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2870">
                Dossier
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-pre" data-node-id="148:2871">{tx ? `${tx.dossierId}  ·  ${structureDe(etat, d)}` : ''}</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="148:2872" data-name="Ligne · Date">
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="148:2873" data-name="Frame">
              <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2874">
                Date
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-pre" data-node-id="148:2875">{tx ? dateHeureLongue(tx.date) : ''}</p>
            </div>
          </div>
          <div className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full whitespace-nowrap" data-node-id="148:2876" data-name="Ligne · Réseau Solana">
            <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="148:2877" data-name="Frame">
              <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="148:2878">
                Réseau Solana
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="148:2879">
                {tx ? `Signature ${raccourcirHash(tx.hash)}` : ''}
              </p>
            </div>
            <p className="font-sans font-semibold relative shrink-0 text-[13px] text-[color:var(--role\/primary,#6d28d9)]" data-node-id="148:2880">
              Explorer
            </p>
          </div>
          <div className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full whitespace-nowrap" data-node-id="148:2881" data-name="Ligne · Statut">
            <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px overflow-clip relative" data-node-id="148:2882" data-name="Frame">
              <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="148:2883">
                Statut
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="148:2884">
                Confirmé on-chain
              </p>
            </div>
            <p className="font-sans font-semibold relative shrink-0 text-[13px] text-[color:var(--color\/brand,#6d28d9)]" data-node-id="148:2885">
              OK
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10406" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="148:2886" data-name="Btn · Ouvrir l’explorateur Solana">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I148:2886;86:117">
              <p className="lh-auto">Ouvrir l’explorateur Solana</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center overflow-clip pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="148:2888" data-name="Tab bar Financier · Transactions">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-[361px]" data-node-id="239:11397" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2889" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2890" data-name="PWA v2 / ic / house-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouseMuted} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="148:2893" data-name="Tab · Transactions">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2894" data-name="PWA v2 / ic / clipboard">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboard} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="148:2896">
              <p className="lh-auto">Transactions</p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="148:2897" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="148:2898" data-name="Centre">
              <div className="overflow-clip relative shrink-0 size-[24px]" data-node-id="148:2899" data-name="PWA v2 / ic / plus-blanc">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPlusBlanc} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2901" data-name="Tab · Rapports">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2902" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2905" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2906" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
