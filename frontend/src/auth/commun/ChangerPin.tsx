/* Écran ajouté (demande de Michel) : changement du code PIN, sur le gabarit Figma B-12. */
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcLock from '../../assets/figma/ic-lock-a2deb2fe.svg';
import imgIcBackspace from '../../assets/figma/ic-backspace-44510011.svg';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { usePave } from '../../app/usePave';
import { PointsPin } from '../../components/ui/PointsPin';
import { useSessionApp } from '../../app/sessionContext';
import { comptesService } from '../../services/comptes';
import { verifierPin } from '../../services/pin';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

const TITRES = ['Code PIN actuel', 'Nouveau code PIN', 'Confirmez le nouveau code'];

export default function ChangerPin() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { compte } = useSessionApp();
  const [etape, setEtape] = useState(0);
  const [nouveau, setNouveau] = useState('');
  const [erreur, setErreur] = useState('');
  const { code, setCode, actions } = usePave(4, async (pin) => {
    if (!compte) return;
    const echec = (msg: string) => {
      setErreur(msg);
      setTimeout(() => setCode(''), 600);
    };
    if (etape === 0) {
      if (!(await verifierPin(pin, compte.pinSalt, compte.pinHash))) return echec('Code PIN incorrect');
      setErreur(''); setCode(''); setEtape(1);
    } else if (etape === 1) {
      if (await verifierPin(pin, compte.pinSalt, compte.pinHash)) return echec('Le nouveau code doit être différent de l’actuel');
      setNouveau(pin); setErreur(''); setCode(''); setEtape(2);
    } else if (pin !== nouveau) {
      echec('Les deux codes ne correspondent pas');
    } else {
      await comptesService.changerPin(compte.id, pin);
      navigate(pathname.replace(/pin$/, 'informations?pin=1'), { replace: true });
    }
  });
  useActions({ ...actions, '86:579': () => undefined, '86:586': () => navigate(-1) });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="86:579" data-name="Changer le code PIN">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="86:580" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:580;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:580;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:580;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="86:584" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9632" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:585" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="86:586" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8829" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:9633" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="86:595" data-name="Frame">
            <div className="relative shrink-0 size-[28px]" data-node-id="210:8831" data-name="ic/lock">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcLock} />
            </div>
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="86:598">
              {TITRES[etape]}
            </p>
            <p className="[word-break:break-word] font-sans font-normal leading-[18px] min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="86:599" data-erreur={erreur ? "1" : undefined}>
              {erreur || 'Quatre chiffres pour ouvrir TrustFund et accéder à votre compte.'}
            </p>
            <div className="h-[16px] relative shrink-0 w-[112px]" data-node-id="86:600" data-name="Points PIN">
              <PointsPin remplis={code.length} erreur={Boolean(erreur)} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9634" data-name="Zone basse · Actions">
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="86:606" data-name="Clavier PIN">
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:607" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:608" data-name="Touche 1">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[13px]" data-node-id="86:609">
                  <p className="lh-auto">1</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:610" data-name="Touche 2">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="86:611">
                  <p className="lh-auto">2</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:612" data-name="Touche 3">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[15px]" data-node-id="86:613">
                  <p className="lh-auto">3</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:614" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:615" data-name="Touche 4">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[18px]" data-node-id="86:616">
                  <p className="lh-auto">4</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:617" data-name="Touche 5">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="86:618">
                  <p className="lh-auto">5</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:619" data-name="Touche 6">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[14px]" data-node-id="86:620">
                  <p className="lh-auto">6</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:621" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:622" data-name="Touche 7">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[15px]" data-node-id="86:623">
                  <p className="lh-auto">7</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:624" data-name="Touche 8">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="86:625">
                  <p className="lh-auto">8</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:626" data-name="Touche 9">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[10px]" data-node-id="86:627">
                  <p className="lh-auto">9</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:628" data-name="Frame">
              <div className="h-[52px] relative shrink-0 w-[96px]" data-node-id="283:1165" data-name="Espace" />
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:630" data-name="Touche 0">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[23px]" data-node-id="86:631">
                  <p className="lh-auto">0</p>
                </div>
              </div>
              <div className="content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="86:632" data-name="Touche ⌫">
                <div className="relative shrink-0 size-[22px]" data-node-id="210:8833" data-name="ic/backspace">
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
