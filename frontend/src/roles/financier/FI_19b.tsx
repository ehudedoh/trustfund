// FI-19b · Transactions · vide · iOS — généré depuis Figma (nœud 257:11150), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcBell from '../../assets/figma/pwa-v2-ic-bell-ff83d07f.svg';
import imgIllustrationEtatVide from '../../assets/figma/illustration-etat-vide-7968dbba.svg';
import imgPwaV2IcHouseMuted from '../../assets/figma/pwa-v2-ic-house-muted-4782ff01.svg';
import imgPwaV2IcClipboard from '../../assets/figma/pwa-v2-ic-clipboard-2810c326.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-e259bc59.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSessionApp } from '../../app/sessionContext';
import { lignesTransactions } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function PwaV2IcPlusBlanc({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-node-id="141:780" data-name="PWA v2 / ic / plus-blanc">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPlusBlanc} />
    </div>
  );
}

export default function Fi19BTransactionsVideIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const n = compte ? lignesTransactions(etat, compte.id).length : 0;
  useEffect(() => {
    if (n > 0) navigate('/financier/fi-19', { replace: true });
  }, [n, navigate]);
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="257:11150" data-name="FI-19b · Transactions · vide · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="257:11151" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I257:11151;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I257:11151;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I257:11151;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="257:11152" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="257:11153" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="257:11154" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="257:11155" data-name="Logo">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I257:11155;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I257:11155;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="257:11156">
              TrustFund
            </p>
          </div>
          <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="257:11157" data-name="Notif">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="257:11158" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="257:11159" data-name="PWA v2 / ic / bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
              </div>
            </div>
          </div>
        </div>
        <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="257:11161">
          Transactions
        </p>
        <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="257:11162">
          {`Tous les mouvements du ${compte?.structure ?? ''}, avec lien Solana.`}
        </p>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-center justify-center min-h-px overflow-clip py-[24px] relative w-full" data-node-id="257:11261" data-name="État vide · Transactions">
          <div className="h-[170px] relative shrink-0 w-[220px]" data-node-id="257:11262" data-name="Illustration · État vide">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIllustrationEtatVide} />
          </div>
          <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[#111827] text-[20px] text-center w-[min-content]" data-node-id="257:11274">
            Aucune transaction pour l’instant
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[#6b7280] text-[14px] text-center w-[min-content]" data-node-id="257:11275">
            Vos dépôts en séquestre et vos décaissements apparaîtront ici dès le premier mouvement.
          </p>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-[220px]" data-node-id="257:11276" data-name="Btn · Déposer des fonds">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I257:11276;86:117">
              <p className="lh-auto">Déposer des fonds</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center overflow-clip pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="257:11183" data-name="Tab bar Financier · Transactions">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-[361px]" data-node-id="257:11184" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="257:11185" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="257:11186" data-name="PWA v2 / ic / house-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouseMuted} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="257:11188" data-name="Tab · Transactions">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="257:11189" data-name="PWA v2 / ic / clipboard">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboard} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="257:11190">
              <p className="lh-auto">Transactions</p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="257:11191" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="257:11192" data-name="Centre">
              <PwaV2IcPlusBlanc className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="257:11194" data-name="Tab · Rapports">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="257:11195" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="257:11197" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="257:11198" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
