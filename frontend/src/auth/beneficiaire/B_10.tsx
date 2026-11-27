// B-10 · Code renvoyé · iOS — généré depuis Figma (nœud 86:507), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgEllipse from '../../assets/figma/ellipse-807cade3.svg';
import imgEllipse1 from '../../assets/figma/ellipse-9bbc05f9.svg';
import imgIcCheck from '../../assets/figma/ic-check-d9d224dc.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useRoleAuth } from '../commun/logique';
import { cheminAuth } from '../../services/flux';
import { useState } from 'react';
import { telephoneEnCours } from '../commun/logique';
import { smsService } from '../../services/sms';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B10CodeRenvoyeIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const tel = telephoneEnCours();
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');
  const renvoyer = () => {
    smsService.envoyer(tel);
    setCode('');
    setErreur('');
    navigate(cheminAuth(role, 10), { replace: true });
  };
  const saisirCode = (brut: string) => {
    const c = brut.replace(/\D/g, '').slice(0, 6);
    setCode(c);
    setErreur('');
    if (c.length === 6) {
      if (smsService.verifier(c)) navigate(cheminAuth(role, 11));
      else {
        setErreur('Code incorrect. Vérifiez le SMS et réessayez.');
        setTimeout(() => setCode(''), 600);
      }
    }
  };
  useActions({
    '86:507': () => undefined,
    'name:Lien · Renvoyer': renvoyer,
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="86:507" data-name="B-10 · Code renvoyé · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="86:508" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:508;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:508;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:508;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="86:512" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9628" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:513" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="86:514" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8823" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-center justify-center min-h-px relative w-full" data-node-id="216:9629" data-name="Zone centrale · Contenu">
          <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] text-center w-full" data-node-id="86:523">
            Entrez le code
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-full" data-node-id="86:524" data-erreur={(erreur) ? "1" : undefined}>
            {erreur || `Un nouveau code a été envoyé au ${tel}.`}
          </p>
          <div className="content-stretch flex items-start justify-center overflow-clip relative shrink-0 w-full" data-node-id="86:525" data-name="Frame">
            <div className="content-stretch flex gap-[8px] items-start justify-center overflow-clip relative shrink-0" data-node-id="86:526" data-name="Cases code">
<input className="tf-code-saisie" value={code} onChange={(e) => saisirCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus aria-label="Code reçu par SMS" />
              {code.length > 0 ? (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:527" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:528">
                  <p className="lh-auto">{code[0]}</p>
                </div>
              </div>) : (<div className="bg-[var(--color\/surface,white)] border border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:527" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:528">
                  <p className="lh-auto">{'\u200B'}</p>
                </div>
              </div>)}
              {code.length > 1 ? (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:529" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:530">
                  <p className="lh-auto">{code[1]}</p>
                </div>
              </div>) : (<div className="bg-[var(--color\/surface,white)] border border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:529" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:530">
                  <p className="lh-auto">{'\u200B'}</p>
                </div>
              </div>)}
              {code.length > 2 ? (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:531" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:532">
                  <p className="lh-auto">{code[2]}</p>
                </div>
              </div>) : (<div className="bg-[var(--color\/surface,white)] border border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:531" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:532">
                  <p className="lh-auto">{'\u200B'}</p>
                </div>
              </div>)}
              {code.length > 3 ? (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:533" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:534">
                  <p className="lh-auto">{code[3]}</p>
                </div>
              </div>) : (<div className="bg-[var(--color\/surface,white)] border border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:533" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:534">
                  <p className="lh-auto">{'\u200B'}</p>
                </div>
              </div>)}
              {code.length > 4 ? (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:535" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:536">
                  <p className="lh-auto">{code[4]}</p>
                </div>
              </div>) : (<div className="bg-[var(--color\/surface,white)] border border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:535" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:536">
                  <p className="lh-auto">{'\u200B'}</p>
                </div>
              </div>)}
              {code.length > 5 ? (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--role\/primary,#6d28d9)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:537" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:538">
                  <p className="lh-auto">{code[5]}</p>
                </div>
              </div>) : (<div className="bg-[var(--color\/surface,white)] border border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[14px] shrink-0 w-[44px]" data-node-id="86:537" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[20px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:538">
                  <p className="lh-auto">{'\u200B'}</p>
                </div>
              </div>)}
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center relative shrink-0 w-full" data-node-id="86:539" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[72px]" data-node-id="183:4870" data-name="Cercle">
              <div className="absolute left-[3.5px] size-[65px] top-[3.5px]" data-node-id="183:4871" data-name="Ellipse">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse} />
              </div>
              <div className="absolute left-[3.5px] size-[64px] top-[5.5px]" data-node-id="183:4872" data-name="Ellipse">
                <div className="absolute inset-[-2.34%_14.5%_84.43%_47.66%]">
                  <img alt="" className="block max-w-none size-full" src={imgEllipse1} />
                </div>
              </div>
              <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[29.5px] not-italic right-[28.5px] text-[14px] text-[color:var(--color\/text,#111827)] text-center top-[22.5px]" data-node-id="183:4873">
                …
              </p>
            </div>
            <p data-name="Lien · Renvoyer" className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[14px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="160:2447">
              Renvoyer le code
            </p>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[8px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[16px] shrink-0 w-full" data-node-id="86:545" data-name="Frame">
            <div className="relative shrink-0 size-[16px]" data-node-id="210:8825" data-name="ic/check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:548">
              <p className="lh-auto">Code renvoyé</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
