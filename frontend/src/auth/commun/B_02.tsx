// B-02 · Splash · Logo assemblé · iOS — généré depuis Figma (nœud 86:152), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-ad2db849.svg';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B02SplashLogoAssembleIOs() {
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="86:152" data-name="B-02 · Splash · Logo assemblé · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="86:153" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:153;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:153;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:153;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col items-start justify-center min-h-px pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="86:157" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[16px] items-center overflow-clip relative shrink-0 w-full" data-node-id="86:159" data-name="Frame">
          <div className="drop-shadow-[0px_6px_9px_rgba(76,29,149,0.2)] relative shrink-0 size-[88px]" data-node-id="86:160" data-name="Logo">
            <div className="absolute inset-[21%]" data-node-id="I86:160;46:130" data-name="Group">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[32px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:165">
            TrustFund
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="86:166">
            Fonds protégés, preuves tracées
          </p>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
