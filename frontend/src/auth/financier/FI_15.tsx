// FI-15 · Compte prêt · iOS — généré depuis Figma (nœud 143:2529), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgCercle from '../../assets/figma/cercle-51c141a0.svg';
import { useSessionApp } from '../../app/sessionContext';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function SuccesCocheCercle({ className }: { className?: string }) {
  return (
    <div className={className || "bg-[var(--color\\/brand-soft,#ede9fe)] content-stretch flex items-center justify-center relative rounded-[48px] size-[96px]"} data-node-id="278:13750" data-name="Succès / Coche cercle">
      <div className="relative shrink-0 size-[64px]" data-node-id="278:13751" data-name="Cercle">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCercle} />
      </div>
    </div>
  );
}

export default function Fi15ComptePretIOs() {
  const { compte } = useSessionApp();
  const prenom = compte?.prenom ?? '';
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:2529" data-name="FI-15 · Compte prêt · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:2530" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:2530;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:2530;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:2530;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="143:2531" data-name="Contenu">
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:10397" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[16px] items-center overflow-clip relative shrink-0 w-full" data-node-id="143:2533" data-name="Frame">
            <SuccesCocheCercle className="bg-[var(--color\/brand-soft,#ede9fe)] content-stretch flex items-center justify-center relative rounded-[48px] shrink-0 size-[96px]" />
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="143:2537">
              Compte prêt
            </p>
            <p className="[word-break:break-word] font-sans font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="143:2538">
              {`Bienvenue, ${prenom}. Votre espace bailleur est prêt. Vous pouvez suivre les fonds et valider les décaissements.`}
</p>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10398" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="143:2540" data-name="Btn · Entrer dans TrustFund">
            <div className="[word-break:break-word] flex flex-[1_0_0] flex-col font-sans font-medium justify-center leading-[0] min-w-px not-italic relative text-[16px] text-[color:var(--role\/on-primary,white)] text-center" data-node-id="I143:2540;86:117">
              <p className="lh-auto">Entrer dans TrustFund</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
