// B-13 · Confirmation du PIN · iOS — généré depuis Figma (nœud 86:639), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcLock from '../../assets/figma/ic-lock-a2deb2fe.svg';
import imgIcBackspace from '../../assets/figma/ic-backspace-44510011.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useRoleAuth } from '../commun/logique';
import { cheminAuth, accueilRole, fluxService } from '../../services/flux';
import { useState } from 'react';
import { usePave } from '../../app/usePave';
import { PointsPin } from '../../components/ui/PointsPin';
import { comptesService } from '../../services/comptes';
import { mettreAJourEtat, lireEtat } from '../../services/stockage';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B13ConfirmationDuPinIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const [erreur, setErreur] = useState('');
  const { code, setCode, actions } = usePave(4, async (pin) => {
    if (pin !== comptesService.pinEnCours()) {
      setErreur('Les deux codes sont différents. Recommencez.');
      setTimeout(() => setCode(''), 600);
      return;
    }
    try {
      if (fluxService.actuel() === 'oubli') {
        const s = lireEtat().session;
        if (!s) throw new Error('Session expirée, reconnectez-vous.');
        await comptesService.changerPin(s.compteId, pin);
        mettreAJourEtat((e) => ({ ...e, pinEnCours: undefined, session: e.session ? { ...e.session, pinValide: true } : null }));
        navigate(accueilRole[s.role], { replace: true });
      } else {
        await comptesService.finaliserInscription(pin);
        navigate(cheminAuth(role, 14));
      }
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Erreur');
      setCode('');
    }
  });
  useActions({ ...actions, '86:639': () => undefined });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="86:639" data-name="B-13 · Confirmation du PIN · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="86:640" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:640;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:640;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:640;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="86:644" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9635" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:645" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="86:646" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8835" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:9636" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="86:655" data-name="Frame">
            <div className="relative shrink-0 size-[28px]" data-node-id="210:8837" data-name="ic/lock">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcLock} />
            </div>
            <p className="[word-break:break-word] font-logo font-bold lh-auto min-w-full relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="86:658">
              Confirmez votre code PIN
            </p>
            <p className="[word-break:break-word] font-sans font-normal leading-[18px] min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] text-center w-[min-content]" data-node-id="86:659" data-erreur={(erreur) ? "1" : undefined}>
              {erreur || 'Saisissez à nouveau les quatre mêmes chiffres.'}
            </p>
            <div className="h-[16px] relative shrink-0 w-[112px]" data-node-id="86:660" data-name="Points PIN">
              <PointsPin remplis={code.length} erreur={Boolean(erreur)} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9637" data-name="Zone basse · Actions">
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="114:6220" data-name="Clavier PIN">
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6221" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6222" data-name="Touche 1">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[13px]" data-node-id="114:6223">
                  <p className="lh-auto">1</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6224" data-name="Touche 2">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="114:6225">
                  <p className="lh-auto">2</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6226" data-name="Touche 3">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[15px]" data-node-id="114:6227">
                  <p className="lh-auto">3</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6228" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6229" data-name="Touche 4">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[18px]" data-node-id="114:6230">
                  <p className="lh-auto">4</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6231" data-name="Touche 5">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="114:6232">
                  <p className="lh-auto">5</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6233" data-name="Touche 6">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[14px]" data-node-id="114:6234">
                  <p className="lh-auto">6</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6235" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6236" data-name="Touche 7">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[15px]" data-node-id="114:6237">
                  <p className="lh-auto">7</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6238" data-name="Touche 8">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[16px]" data-node-id="114:6239">
                  <p className="lh-auto">8</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6240" data-name="Touche 9">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[10px]" data-node-id="114:6241">
                  <p className="lh-auto">9</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="114:6242" data-name="Frame">
              <div className="h-[52px] relative shrink-0 w-[96px]" data-node-id="283:1166" data-name="Espace" />
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6244" data-name="Touche 0">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center w-[23px]" data-node-id="114:6245">
                  <p className="lh-auto">0</p>
                </div>
              </div>
              <div className="content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="114:6246" data-name="Touche ⌫">
                <div className="relative shrink-0 size-[22px]" data-node-id="210:8839" data-name="ic/backspace">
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
