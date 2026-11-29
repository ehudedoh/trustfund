// F-08 · Envoi en cours · iOS — généré depuis Figma (nœud 129:3485), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgEllipse from '../../assets/figma/ellipse-a7c76fcb.svg';
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useRoleAuth } from '../commun/logique';
import { cheminAuth } from '../../services/flux';
import { useEffect } from 'react';
import { comptesService } from '../../services/comptes';
import { telephoneEnCours } from '../commun/logique';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function SkeletonEnvoiEnCours({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex flex-col gap-[12px] items-start relative w-[345px]"} data-node-id="241:9978" data-name="Skeleton / Envoi en cours" data-anim="pulse">
      <div className="bg-white content-stretch flex flex-col gap-[12px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="241:9979" data-name="Carte skeleton">
        <div className="bg-[#ececf1] h-[12px] relative rounded-[6px] shrink-0 w-[120px]" data-node-id="241:9980" data-name="Rectangle" />
        <div className="bg-[#ececf1] h-[30px] relative rounded-[10px] shrink-0 w-[220px]" data-node-id="241:9981" data-name="Rectangle" />
        <div className="bg-[#ececf1] h-[12px] relative rounded-[6px] shrink-0 w-[280px]" data-node-id="241:9982" data-name="Rectangle" />
        <div className="bg-[#ececf1] h-[12px] relative rounded-[6px] shrink-0 w-[200px]" data-node-id="241:9983" data-name="Rectangle" />
      </div>
      <div className="bg-white content-stretch flex gap-[12px] items-center overflow-clip p-[14px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="241:9984" data-name="Ligne skeleton">
        <div className="relative shrink-0 size-[44px]" data-node-id="241:9985" data-name="Ellipse">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse} />
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0" data-node-id="241:9986" data-name="Frame">
          <div className="bg-[#ececf1] h-[12px] relative rounded-[6px] shrink-0 w-[160px]" data-node-id="241:9987" data-name="Rectangle" />
          <div className="bg-[#ececf1] h-[10px] relative rounded-[5px] shrink-0 w-[110px]" data-node-id="241:9988" data-name="Rectangle" />
        </div>
      </div>
      <div className="bg-white content-stretch flex gap-[12px] items-center overflow-clip p-[14px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="241:9989" data-name="Ligne skeleton">
        <div className="relative shrink-0 size-[44px]" data-node-id="241:9990" data-name="Ellipse">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse} />
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0" data-node-id="241:9991" data-name="Frame">
          <div className="bg-[#ececf1] h-[12px] relative rounded-[6px] shrink-0 w-[160px]" data-node-id="241:9992" data-name="Rectangle" />
          <div className="bg-[#ececf1] h-[10px] relative rounded-[5px] shrink-0 w-[110px]" data-node-id="241:9993" data-name="Rectangle" />
        </div>
      </div>
    </div>
  );
}

export default function F08EnvoiEnCoursIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const tel = telephoneEnCours();
  useEffect(() => {
    const suivant = comptesService.inscription()?.email ? 11 : 9;
    const t = setTimeout(() => navigate(cheminAuth(role, suivant), { replace: true }), 1500);
    return () => clearTimeout(t);
  }, [navigate, role]);
  useActions({});
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="129:3485" data-name="F-08 · Envoi en cours · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="129:3486" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I129:3486;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I129:3486;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I129:3486;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="129:3487" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10036" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="129:3488" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="129:3489" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8911" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:10037" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[16px] items-center overflow-clip relative shrink-0 w-full" data-node-id="129:3495" data-name="Frame">
            <SkeletonEnvoiEnCours className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-[345px]" />
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[24px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="129:3501">
              Envoi en cours
            </p>
            <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="129:3502">
              {`Nous envoyons un code au ${tel}.`}
            </p>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
