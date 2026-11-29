// FI-14 · Appairage du téléphone · iOS — généré depuis Figma (nœud 143:2440), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgQrAppairage from '../../assets/figma/qr-appairage-6b38afcf.png';
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function QrAppairage({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative rounded-[16px] size-[160px]"} data-node-id="298:12991" data-name="QR / Appairage">
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full" src={imgQrAppairage} />
    </div>
  );
}

export default function Fi14AppairageDuTelephoneIOs() {
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:2440" data-name="FI-14 · Appairage du téléphone · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:2441" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:2441;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:2441;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:2441;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="143:2442" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10394" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2443" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="143:2444" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:9069" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-center justify-center min-h-px relative w-full" data-node-id="216:10395" data-name="Zone centrale · Contenu">
          <p className="[word-break:break-word] font-logo font-bold leading-[32px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] text-center w-full" data-node-id="143:2449">
            Lier un nouvel appareil
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-full" data-node-id="143:2450">
            Scannez le QR depuis l’autre téléphone, ou saisissez le code.
          </p>
          <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 w-full" data-node-id="143:2451" data-name="Frame">
            <QrAppairage className="relative rounded-[16px] shrink-0 size-[160px]" />
          </div>
          <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-full" data-node-id="143:2509">
            Ou le code à 6 chiffres
          </p>
          <div className="content-stretch flex items-start justify-center overflow-clip relative shrink-0 w-full" data-node-id="143:2510" data-name="Frame">
            <div className="content-stretch flex gap-[8px] items-start justify-center overflow-clip relative shrink-0" data-node-id="143:2511" data-name="Cases code">
              <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="143:2512" data-name="Frame">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[20px] text-[color:var(--color\/text,#111827)] text-center" data-node-id="143:2513">
                  2
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="143:2514" data-name="Frame">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[20px] text-[color:var(--color\/text,#111827)] text-center" data-node-id="143:2515">
                  7
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="143:2516" data-name="Frame">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[20px] text-[color:var(--color\/text,#111827)] text-center" data-node-id="143:2517">
                  4
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="143:2518" data-name="Frame">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[20px] text-[color:var(--color\/text,#111827)] text-center" data-node-id="143:2519">
                  1
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="143:2520" data-name="Frame">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[20px] text-[color:var(--color\/text,#111827)] text-center" data-node-id="143:2521">
                  9
                </p>
              </div>
              <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="143:2522" data-name="Frame">
                <p className="[word-break:break-word] flex-[1_0_0] font-logo font-semibold lh-auto min-w-px relative text-[20px] text-[color:var(--color\/text,#111827)] text-center" data-node-id="143:2523">
                  0
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10396" data-name="Zone basse · Actions">
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="143:2525" data-name="Btn · Passer">
            <div className="[word-break:break-word] flex flex-[1_0_0] flex-col font-sans font-medium justify-center leading-[0] min-w-px not-italic relative text-[16px] text-[color:var(--color\/text,#111827)] text-center" data-node-id="I143:2525;86:121">
              <p className="lh-auto">Passer</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
