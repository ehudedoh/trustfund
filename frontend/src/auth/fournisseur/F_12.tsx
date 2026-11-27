// F-12 · Création du PIN · iOS — généré depuis Figma (nœud 129:3601), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcLock from '../../assets/figma/ic-lock-a2deb2fe.svg';
import imgIcBackspace from '../../assets/figma/ic-backspace-44510011.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useRoleAuth } from '../commun/logique';
import { cheminAuth } from '../../services/flux';
import { usePave } from '../../app/usePave';
import { PointsPin } from '../../components/ui/PointsPin';
import { comptesService } from '../../services/comptes';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function F12CreationDuPinIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const { code, actions } = usePave(4, (pin) => {
    comptesService.definirPinEnCours(pin);
    navigate(cheminAuth(role, 13));
  });
  useActions({ ...actions, '129:3601': () => undefined });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="129:3601" data-name="F-12 · Création du PIN · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="129:3602" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I129:3602;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I129:3602;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I129:3602;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="129:3603" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10044" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="129:3604" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="129:3605" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8921" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:10045" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="129:3610" data-name="Frame">
            <div className="relative shrink-0 size-[28px]" data-node-id="210:8923" data-name="ic/lock">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcLock} />
            </div>
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="129:3613">
              Créez votre code PIN
            </p>
            <p className="[word-break:break-word] font-sans font-normal leading-[18px] min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="129:3614">
              Quatre chiffres pour ouvrir TrustFund et accéder à votre compte.
            </p>
            <div className="h-[16px] relative shrink-0 w-[112px]" data-node-id="129:3615" data-name="Points PIN">
              <PointsPin remplis={code.length} erreur={false} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10046" data-name="Zone basse · Actions">
          <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="129:3621" data-name="Clavier PIN">
            <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="114:6460" data-name="Clavier PIN">
              <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6461" data-name="Frame">
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6462" data-name="Touche 1">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[13px]" data-node-id="114:6463">
                    <p className="lh-auto">1</p>
                  </div>
                </div>
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6464" data-name="Touche 2">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="114:6465">
                    <p className="lh-auto">2</p>
                  </div>
                </div>
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6466" data-name="Touche 3">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[15px]" data-node-id="114:6467">
                    <p className="lh-auto">3</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6468" data-name="Frame">
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6469" data-name="Touche 4">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[18px]" data-node-id="114:6470">
                    <p className="lh-auto">4</p>
                  </div>
                </div>
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6471" data-name="Touche 5">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="114:6472">
                    <p className="lh-auto">5</p>
                  </div>
                </div>
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6473" data-name="Touche 6">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[14px]" data-node-id="114:6474">
                    <p className="lh-auto">6</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6475" data-name="Frame">
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6476" data-name="Touche 7">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[15px]" data-node-id="114:6477">
                    <p className="lh-auto">7</p>
                  </div>
                </div>
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6478" data-name="Touche 8">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="114:6479">
                    <p className="lh-auto">8</p>
                  </div>
                </div>
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6480" data-name="Touche 9">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[10px]" data-node-id="114:6481">
                    <p className="lh-auto">9</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6482" data-name="Frame">
                <div className="h-[52px] relative shrink-0 w-[96px]" data-node-id="283:3474" data-name="Espace" />
                <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6484" data-name="Touche 0">
                  <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[23px]" data-node-id="114:6485">
                    <p className="lh-auto">0</p>
                  </div>
                </div>
                <div className="content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6486" data-name="Touche ⌫">
                  <div className="relative shrink-0 size-[22px]" data-node-id="210:8925" data-name="ic/backspace">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBackspace} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
