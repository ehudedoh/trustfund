// FI-17 · Saisie du PIN · iOS — généré depuis Figma (nœud 143:2601), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcBackspace from '../../assets/figma/ic-backspace-44510011.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useRoleAuth } from '../commun/logique';
import { cheminAuth, accueilRole, fluxService } from '../../services/flux';
import { useEffect, useState } from 'react';
import { usePave } from '../../app/usePave';
import { PointsPin } from '../../components/ui/PointsPin';
import { PhotoProfil } from '../../components/ui/PhotoProfil';
import { compteMemorise } from '../commun/logique';
import { sessionService } from '../../services/session';
import { smsService } from '../../services/sms';
import { afficherTel, initiales } from '../../services/format';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi17SaisieDuPinIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const compte = compteMemorise();
  const [erreur, setErreur] = useState('');
  useEffect(() => {
    if (!compte) navigate(cheminAuth(role, 16), { replace: true });
  }, [compte, navigate, role]);
  const { code, setCode, actions } = usePave(4, async (pin) => {
    if (await sessionService.validerPin(pin)) navigate(accueilRole[compte?.role ?? role], { replace: true });
    else {
      setErreur('Code PIN incorrect');
      setTimeout(() => setCode(''), 600);
    }
  });
  useActions({
    ...actions,
    '143:2601': () => undefined,
    'name:Lien · PIN oublié': oublie,
  });
  function oublie() {
    if (!compte) return;
    fluxService.definir('oubli');
    smsService.envoyer(afficherTel(compte.telephone));
    navigate(cheminAuth(compte.role, 9));
  }
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:2601" data-name="FI-17 · Saisie du PIN · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:2602" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:2602;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:2602;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:2602;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="143:2603" data-name="Contenu">
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="216:10402" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip pt-[24px] relative shrink-0 w-full" data-node-id="143:2604" data-name="Frame">
            <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[32px] shrink-0 size-[64px]" data-node-id="143:2605" data-name="Frame">
<PhotoProfil photoId={compte?.photoProfilId} />
              {!compte?.photoProfilId && (
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[18px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="143:2606">
                {initiales(compte?.prenom ?? '', compte?.nom ?? '')}
              </p>
              )}
            </div>
            <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[24px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2607">
              {`Bonjour, ${compte?.prenom ?? ''}`}
            </p>
            <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="143:2608" data-erreur={(erreur) ? "1" : undefined}>
              {erreur || 'Entrez votre code PIN'}
            </p>
            <div className="h-[16px] relative shrink-0 w-[112px]" data-node-id="143:2609" data-name="Points PIN">
              <PointsPin remplis={code.length} erreur={Boolean(erreur)} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10403" data-name="Zone basse · Actions">
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="143:2615" data-name="Clavier PIN">
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2616" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2617" data-name="Touche 1">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2618">
                  <p className="lh-auto">1</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2619" data-name="Touche 2">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2620">
                  <p className="lh-auto">2</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2621" data-name="Touche 3">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2622">
                  <p className="lh-auto">3</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2623" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2624" data-name="Touche 4">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2625">
                  <p className="lh-auto">4</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2626" data-name="Touche 5">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2627">
                  <p className="lh-auto">5</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2628" data-name="Touche 6">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2629">
                  <p className="lh-auto">6</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2630" data-name="Frame">
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2631" data-name="Touche 7">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2632">
                  <p className="lh-auto">7</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2633" data-name="Touche 8">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2634">
                  <p className="lh-auto">8</p>
                </div>
              </div>
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2635" data-name="Touche 9">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2636">
                  <p className="lh-auto">9</p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2637" data-name="Frame">
              <div className="h-[52px] relative shrink-0 w-[96px]" data-node-id="283:4959" data-name="Espace" />
              <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2639" data-name="Touche 0">
                <div className="[word-break:break-word] flex flex-col font-logo font-semibold justify-center leading-[0] relative shrink-0 text-[22px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="143:2640">
                  <p className="lh-auto">0</p>
                </div>
              </div>
              <div className="content-stretch flex h-[52px] items-center justify-center overflow-clip relative rounded-[16px] shrink-0 w-[96px]" data-node-id="143:2641" data-name="Touche ⌫">
                <div className="relative shrink-0 size-[22px]" data-node-id="210:9073" data-name="ic/backspace">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBackspace} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex items-start justify-center overflow-clip relative shrink-0 w-full" data-node-id="143:2644" data-name="Frame">
            <p data-name="Lien · PIN oublié" className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[13px] text-[color:var(--role\/primary,#6d28d9)] whitespace-nowrap" data-node-id="143:2645">
              PIN oublié
            </p>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
