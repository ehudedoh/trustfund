// B-26 · Dossier approuvé · iOS — généré depuis Figma (nœud 95:756), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcBell from '../../assets/figma/ic-bell-63f39822.svg';
import imgIcCheck from '../../assets/figma/ic-check-4772d318.svg';
import imgIcHouse from '../../assets/figma/ic-house-eb76b2d4.svg';
import imgIcFolder from '../../assets/figma/ic-folder-fd3d5c41.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { useEffect } from 'react';
import { formatFcfa } from '../../services/format';
import { dossierBeneficiaire } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B26DossierApprouveIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierBeneficiaire(etat, compte.id, courantService.dossier()) : undefined;
  const suivante = d?.tranches.find((t) => t.etape !== 'paye');
  useEffect(() => {
    if (compte && !suivante) navigate('/beneficiaire/b-23', { replace: true });
  }, [compte, suivante, navigate]);
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:756" data-name="B-26 · Dossier approuvé · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:757" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:757;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:757;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:757;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="95:761" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9668" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:762" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="95:763" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8887" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
            <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="95:771" data-name="Frame">
              <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="95:772" data-name="Frame">
                <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="200:9814" data-name="ic/bell">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBell} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:9669" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[16px] items-center overflow-clip relative shrink-0 w-full" data-node-id="95:777" data-name="Frame">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[44px] shrink-0 size-[88px]" data-node-id="95:778" data-name="Frame">
              <div className="relative shrink-0 size-[40px]" data-node-id="210:8889" data-name="ic/check">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
              </div>
            </div>
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="95:781">
              Dossier approuvé
            </p>
            <p className="[word-break:break-word] font-sans font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="95:782">
              {`Dossier validé. Le financier pourra verser la tranche de ${formatFcfa(suivante?.montant ?? 0)} au fournisseur après vérification des preuves et score ≥ 80 %.`}
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9670" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="95:784" data-name="Btn · Voir le coffre">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:784;86:117">
              <p className="lh-auto">Voir le coffre</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:786" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:786;239:11387" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:786;86:32" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:786;210:8763" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I95:786;86:36" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:786;210:8765" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:786;86:39">
              <p className="lh-auto">Dossier</p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:786;86:40" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:786;86:41" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:786;210:8767" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:786;86:44" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:786;210:8769" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:786;86:48" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:786;210:8771" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
