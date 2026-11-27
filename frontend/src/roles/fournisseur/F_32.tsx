// F-32 · Fonds reçus · iOS — généré depuis Figma (nœud 143:1849), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcBell from '../../assets/figma/pwa-v2-ic-bell-ff83d07f.svg';
import imgPwaV2IcCheckBlanc from '../../assets/figma/pwa-v2-ic-check-blanc-e4b31422.svg';
import imgPwaV2IcHouse from '../../assets/figma/pwa-v2-ic-house-52b4e8cd.svg';
import imgPwaV2IcClipboardMuted from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgPwaV2IcTruckMuted from '../../assets/figma/pwa-v2-ic-truck-muted-a02be048.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { formatFcfa } from '../../services/format';
import { tranchePayee } from '../../services/recu';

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

export default function F32FondsRecusIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const payes = etat.dossiers
    .filter((d) => d.fournisseurId === compte?.id)
    .flatMap((d) => d.tranches.filter((t) => t.etape === 'paye' && t.payeLe).map((t) => ({ d, t })))
    .sort((a, b) => (b.t.payeLe ?? '').localeCompare(a.t.payeLe ?? ''));
  const dp = payes[0]?.d;
  const t = tranchePayee(dp, payes[0]?.t.index);
  useActions({
    '143:1875': () => {
      if (!dp || !t) return;
      courantService.ouvrirDossier(dp.id);
      courantService.maj({ tranche: t.index });
      navigate('/fournisseur/f-39');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:1849" data-name="F-32 · Fonds reçus · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:1850" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:1850;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:1850;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:1850;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="143:1854" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10091" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:1855" data-name="En-tête">
            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="143:1856" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:3117" data-name="Logo">
                <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:3117;164:9287" data-name="Logo / Icône">
                  <div className="absolute inset-[21%]" data-node-id="I164:3117;164:9287;46:130" data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                  </div>
                </div>
              </div>
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:1862">
                TrustFund
              </p>
            </div>
            <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="143:1863" data-name="Notif">
              <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="143:1864" data-name="Frame">
                <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="143:1865" data-name="PWA v2 / ic / bell">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-center justify-center min-h-px relative w-full" data-node-id="143:1868" data-name="Frame">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[44px] shrink-0 size-[88px]" data-node-id="143:1869" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[40px]" data-node-id="143:1870" data-name="PWA v2 / ic / check-blanc">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCheckBlanc} />
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:1872">
            Fonds reçus
          </p>
          <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[36px] text-[color:var(--role\/primary,#6d28d9)] tracking-[-0.72px] whitespace-nowrap" data-node-id="143:1873">
            {t ? formatFcfa(t.montant) : formatFcfa(0)}
          </p>
          <div className="[word-break:break-word] font-sans font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="143:1874">
            <p className="lh-auto mb-0">Paiement de TF-2026-0142 versé sur votre compte.</p>
            <p className="lh-auto">{dp ? `Paiement de ${dp.id} versé sur votre compte.` : 'Aucun paiement reçu pour l’instant.'}</p>
          </div>
          <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[13px] text-[color:var(--role\/primary,#6d28d9)] whitespace-nowrap" data-node-id="143:1875">
            Ouvrir dans l’explorateur Solana
          </p>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10092" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="143:1876" data-name="Btn · Retour à l’accueil">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:1876;86:117">
              <p className="lh-auto">Retour à l’accueil</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="143:1878" data-name="PWA v2 / Tab bar Fournisseur / Accueil">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I143:1878;239:11391" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I143:1878;141:794" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1878;141:795" data-name="PWA v2 / ic / house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:1878;141:797">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1878;141:798" data-name="Tab · Commandes">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1878;141:799" data-name="PWA v2 / ic / clipboard-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboardMuted} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I143:1878;141:802" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I143:1878;141:803" data-name="Centre">
              <PwaV2IcPlusBlanc className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1878;141:806" data-name="Tab · Livraison">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1878;141:807" data-name="PWA v2 / ic / truck-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcTruckMuted} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1878;141:810" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1878;141:811" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
