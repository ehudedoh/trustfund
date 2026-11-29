// F-16 · En attente de validation admin · iOS — généré depuis Figma (nœud 134:710), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCheck from '../../assets/figma/ic-check-4772d318.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function F16EnAttenteDeValidationAdminIOs() {
  const navigate = useNavigate();
  const { compte } = useSessionApp();
  useActions({
    'name:Btn · Compris': () => navigate(compte?.statutInscription === 'valide' ? '/compte/fournisseur/f-17' : '/fournisseur/f-20'),
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="134:710" data-name="F-16 · En attente de validation admin · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="134:711" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I134:711;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I134:711;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I134:711;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="134:712" data-name="Contenu">
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:10055" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[16px] items-center overflow-clip relative shrink-0 w-full" data-node-id="134:714" data-name="Frame">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[44px] shrink-0 size-[88px]" data-node-id="134:715" data-name="Frame">
              <div className="relative shrink-0 size-[40px]" data-node-id="210:8937" data-name="ic/check">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
              </div>
            </div>
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="134:718">
              En attente de validation
            </p>
            <p className="[word-break:break-word] font-sans font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="134:719">
              {`L’équipe TrustFund vérifie le ${compte?.nomFournisseur || compte?.structure || ''}. Vous serez prévenu par SMS.`}
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10056" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="134:721" data-name="Btn · Compris">
            <div className="[word-break:break-word] flex flex-[1_0_0] flex-col font-sans font-medium justify-center leading-[0] min-w-px not-italic relative text-[16px] text-[color:var(--role\/on-primary,white)] text-center" data-node-id="I134:721;86:117">
              <p className="lh-auto">Compris</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
