// FI-12 · Création du PIN · iOS — généré depuis Figma (nœud 143:2336), fichier aknR4aqtzydmr2nDoQcutR.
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

export default function Fi12CreationDuPinIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const { code, actions } = usePave(4, (pin) => {
    comptesService.definirPinEnCours(pin);
    navigate(cheminAuth(role, 13));
  });
  useActions({ ...actions, '143:2336': () => undefined });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:2336" data-name="FI-12 · Création du PIN · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:2337" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:2337;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:2337;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:2337;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="143:2338" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10388" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2339" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="143:2340" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:9057" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:10389" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="143:2345" data-name="Frame">
            <div className="relative shrink-0 size-[28px]" data-node-id="210:9059" data-name="ic/lock">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcLock} />
            </div>
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="143:2348">
              Créez votre code PIN
            </p>
            <p className="[word-break:break-word] font-sans font-normal leading-[18px] min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="143:2349">
              Quatre chiffres pour ouvrir TrustFund et accéder à votre compte.
            </p>
            <div className="h-[16px] relative shrink-0 w-[112px]" data-node-id="143:2350" data-name="Points PIN">
              <PointsPin remplis={code.length} erreur={false} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10390" data-name="Zone basse · Actions">
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="143:2356" data-name="Clavier PIN">
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2357" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2358" data-name="Touche 1">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2359">
                  1
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2360" data-name="Touche 2">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2361">
                  2
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2362" data-name="Touche 3">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2363">
                  3
                </p>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2364" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2365" data-name="Touche 4">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2366">
                  4
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2367" data-name="Touche 5">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2368">
                  5
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2369" data-name="Touche 6">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2370">
                  6
                </p>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2371" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2372" data-name="Touche 7">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2373">
                  7
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2374" data-name="Touche 8">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2375">
                  8
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2376" data-name="Touche 9">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2377">
                  9
                </p>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2378" data-name="Frame">
              <div className="h-[52px] relative shrink-0 w-[96px]" data-node-id="283:4957" data-name="Espace" />
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2380" data-name="Touche 0">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[22px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2381">
                  0
                </p>
              </div>
              <div className="content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2382" data-name="Touche ⌫">
                <div className="relative shrink-0 size-[22px]" data-node-id="210:9061" data-name="ic/backspace">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBackspace} />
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
