// FI-16 · Connexion · iOS — généré depuis Figma (nœud 143:2580), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useRoleAuth } from '../commun/logique';
import { cheminAuth } from '../../services/flux';
import { useState } from 'react';
import { BoutonGoogle } from '../../components/ui/BoutonGoogle';
import { Saisie } from '../../components/ui/Saisie';
import { suiteConnexionGoogle } from '../commun/googleSuite';
import { compteMemorise } from '../commun/logique';
import { sessionService } from '../../services/session';
import { afficherTel } from '../../services/format';
import { ecranSaisiePin } from '../../services/flux';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi16ConnexionIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const memo = compteMemorise();
  const [tel, setTel] = useState(memo ? afficherTel(memo.telephone) : '+228 ');
  const [erreur, setErreur] = useState('');
  void role;
  useActions({
    'name:Btn · Continuer': async () => {
      const r = await sessionService.connexion(tel);
      if (!r.ok) {
        setErreur(r.erreur.includes('Aucun') ? 'aucun compte pour ce numéro' : '+228 et 8 chiffres');
        return;
      }
      navigate(cheminAuth(r.role, ecranSaisiePin[r.role]));
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:2580" data-name="FI-16 · Connexion · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:2581" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:2581;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:2581;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:2581;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="143:2582" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10399" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2583" data-name="En-tête">
            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="143:2584" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:3142" data-name="Logo">
                <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:3142;164:9287" data-name="Logo / Icône">
                  <div className="absolute inset-[21%]" data-node-id="I164:3142;164:9287;46:130" data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                  </div>
                </div>
              </div>
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:2586">
                TrustFund
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start justify-center min-h-px relative w-full" data-node-id="216:10400" data-name="Zone centrale · Contenu">
          <p className="[word-break:break-word] font-logo font-bold leading-[42px] relative shrink-0 text-[36px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="143:2589">
            {memo ? `Bonjour, ${memo.prenom},` : 'Bonjour,'}
          </p>
          <p className="[word-break:break-word] font-logo font-bold leading-[38px] relative shrink-0 text-[32px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="143:2590">
            content de vous revoir.
          </p>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="143:2591" data-name="Champ · Téléphone">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="143:2592" data-erreur={(erreur) ? "1" : undefined}>
              {erreur ? 'Téléphone · ' + erreur : 'Téléphone'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="143:2593" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2594" valeur={tel} onValeur={setTel} autoComplete="tel" type="tel" inputMode="tel" aria-label="Téléphone" placeholder="+228 90 11 22 33" />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10401" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="143:2596" data-name="Btn · Continuer">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:2596;86:117">
              <p className="lh-auto">Continuer</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="143:2597" data-name="Btn · Créer un compte">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="I143:2597;86:121">
              <p className="lh-auto">Créer un compte</p>
            </div>
          </div>
          <BoutonGoogle onSucces={(p) => void suiteConnexionGoogle(navigate, p, 'connexion', role)} />
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
