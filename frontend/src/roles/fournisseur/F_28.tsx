// F-28 · Preuve hors connexion · iOS — généré depuis Figma (nœud 143:1483), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcCamera from '../../assets/figma/pwa-v2-ic-camera-84d73dd5.svg';
import imgPwaV2IcClock from '../../assets/figma/pwa-v2-ic-clock-37b61ae0.svg';
import imgV2IconShieldCheck from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import imgPwaV2IcHouseMuted from '../../assets/figma/pwa-v2-ic-house-muted-4782ff01.svg';
import imgPwaV2IcClipboardMuted from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgPwaV2IcTruck from '../../assets/figma/pwa-v2-ic-truck-8717d865.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';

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

export default function F28PreuveHorsConnexionIOs() {
  const navigate = useNavigate();
  useActions({ '200:5320': () => navigate('/fournisseur/f-29') });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:1483" data-name="F-28 · Preuve hors connexion · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:1484" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:1484;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:1484;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:1484;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:5290" data-name="Parcours · Preuve hors connexion">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10082" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:5291" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:5292" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:5292;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:5292;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:5298">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5300">
            Preuve hors connexion
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5301">
            Votre capture reste conservée sur l’appareil.
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:10083" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:5302" data-name="Photo enregistrée localement">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:5303" data-name="PWA v2 / ic / camera">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCamera} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:5305" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5306">
                Photo enregistrée localement
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5307">
                Horodatage réel conservé · étape et dossier associés
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:5308" data-name="En attente de réseau">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:5309" data-name="PWA v2 / ic / clock">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClock} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:5311" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5312">
                En attente de réseau
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5313">
                L’envoi reprendra automatiquement au retour de la connexion.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:5314" data-name="Aucun paiement hors ligne">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:5315" data-name="V2 / icon/shield-check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconShieldCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:5317" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5318">
                Aucun paiement hors ligne
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5319">
                La vérification et la décision du financier restent nécessaires.
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10084" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:5320" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:5320;86:117">
              <p className="lh-auto">Voir la file d’envoi</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="143:1568" data-name="PWA v2 / Tab bar Fournisseur / Livraison">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I143:1568;239:11393" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1568;141:836" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1568;141:837" data-name="PWA v2 / ic / house-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouseMuted} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1568;141:840" data-name="Tab · Commandes">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1568;141:841" data-name="PWA v2 / ic / clipboard-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboardMuted} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I143:1568;141:844" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I143:1568;141:845" data-name="Centre">
              <PwaV2IcPlusBlanc className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I143:1568;141:848" data-name="Tab · Livraison">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1568;141:849" data-name="PWA v2 / ic / truck">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcTruck} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:1568;141:851">
              <p className="lh-auto">Livraison</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1568;141:852" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1568;141:853" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
