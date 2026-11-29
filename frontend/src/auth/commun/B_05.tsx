// B-05 · Entrée · Livrer · iOS — généré depuis Figma (nœud 86:274), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgIcArrowRight from '../../assets/figma/ic-arrow-right-55887194.svg';
import imgPagination from '../../assets/figma/pagination-eae07576.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { BoutonGoogle } from '../../components/ui/BoutonGoogle';
import { comptesService } from '../../services/comptes';
import { suiteConnexionGoogle } from './googleSuite';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B05EntreeLivrerIOs() {
  const navigate = useNavigate();
  useActions({
    'name:Btn · Créer un compte': () => {
      comptesService.annulerInscription();
      navigate('/demarrage/b-06');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="86:274" data-name="B-05 · Entrée · Livrer · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="86:275" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:275;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:275;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:275;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="86:279" data-name="Contenu">
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9616" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:280" data-name="En-tête">
            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="86:281" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:9304" data-name="Logo">
                <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:9304;164:9287" data-name="Logo / Icône">
                  <div className="absolute inset-[21%]" data-node-id="I164:9304;164:9287;46:130" data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                  </div>
                </div>
              </div>
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:287">
                TrustFund
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start justify-center min-h-px relative w-full" data-node-id="216:9617" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex h-[306px] items-start justify-center relative shrink-0 w-full" data-node-id="86:289" data-name="Cartes">
            <div className="absolute h-[200px] left-0 overflow-clip top-[-24px] w-[345px]" data-node-id="86:290" data-name="Scène cartes 3D">
              <div className="absolute flex h-[190.324px] items-center justify-center left-[13.31px] top-px w-[304.371px]" data-node-id="86:291">
                <div className="flex-none rotate-8">
                  <div className="[word-break:break-word] bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-col h-[152px] items-start justify-between lh-auto overflow-clip px-[20px] py-[18px] relative rounded-[24px] text-[color:var(--color\/on-brand,white)] w-[286px] whitespace-nowrap" data-name="Carte arrière">
                    <p className="font-sans font-medium not-italic relative shrink-0 text-[11px] tracking-[0.66px]" data-node-id="86:292">
                      TRUSTFUND
                    </p>
                    <p className="font-sans font-normal not-italic relative shrink-0 text-[13px]" data-node-id="86:293">
                      Tranche 1
                    </p>
                    <div className="content-stretch flex items-end justify-between overflow-clip relative shrink-0 text-[22px] w-full" data-node-id="86:294" data-name="Frame">
                      <p className="font-sans font-extrabold not-italic relative shrink-0 tracking-[-0.44px]" data-node-id="86:295">
                        750 000 FCFA
                      </p>
                      <p className="font-logo font-bold relative shrink-0" data-node-id="86:296">
                        →
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute flex h-[181.062px] items-center justify-center left-[29.34px] top-[17px] w-[300.322px]" data-node-id="86:297">
                <div className="-rotate-6 flex-none">
                  <div className="[word-break:break-word] bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-col h-[152px] items-start justify-between lh-auto overflow-clip px-[20px] py-[18px] relative rounded-[24px] text-[color:var(--color\/on-brand,white)] w-[286px] whitespace-nowrap" data-name="Carte avant">
                    <p className="font-sans font-medium not-italic relative shrink-0 text-[11px] tracking-[0.66px]" data-node-id="86:298">
                      AFI MENSAH
                    </p>
                    <p className="font-sans font-normal not-italic relative shrink-0 text-[13px]" data-node-id="86:299">
                      Coffre sécurisé
                    </p>
                    <div className="content-stretch flex items-end justify-between overflow-clip relative shrink-0 text-[22px] w-full" data-node-id="86:300" data-name="Frame">
                      <p className="font-sans font-extrabold not-italic relative shrink-0 tracking-[-0.44px]" data-node-id="86:301">
                        1 250 000 FCFA
                      </p>
                      <p className="font-logo font-bold relative shrink-0" data-node-id="86:302">
                        →
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="86:303" data-name="Titre animé">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0 w-full" data-node-id="86:304" data-name="Frame">
              <p className="[word-break:break-word] font-logo font-bold leading-[38px] relative shrink-0 text-[32px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="86:306">
                Financer
              </p>
            </div>
            <div className="content-stretch flex items-center overflow-clip relative shrink-0 w-full" data-node-id="86:307" data-name="Frame">
              <p className="[word-break:break-word] font-logo font-bold leading-[38px] relative shrink-0 text-[32px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="86:309">
                Tracer
              </p>
            </div>
            <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0 w-full" data-node-id="86:310" data-name="Frame">
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[8px] shrink-0 size-[28px]" data-node-id="86:311" data-name="Frame">
                <div className="relative shrink-0 size-[14px]" data-node-id="210:8807" data-name="ic/arrow-right">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcArrowRight} />
                </div>
              </div>
              <p className="[word-break:break-word] font-logo font-bold leading-[46px] relative shrink-0 text-[40px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:314">
                Livrer
              </p>
            </div>
          </div>
          <p className="[word-break:break-word] font-sans font-normal leading-[22px] not-italic relative shrink-0 text-[15px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="86:315">
            Vos fonds, protégés à chaque étape.
          </p>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9618" data-name="Zone basse · Actions">
          <div className="content-stretch flex items-center justify-center overflow-clip pb-[4px] pt-[8px] relative shrink-0 w-full" data-node-id="135:821" data-name="Pagination">
            <div className="h-[8px] relative shrink-0 w-[52px]" data-node-id="135:822" data-name="Pagination">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPagination} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="86:317" data-name="Btn · Créer un compte">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I86:317;86:117">
              <p className="lh-auto">Créer un compte</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="86:319" data-name="Btn · Se connecter">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="I86:319;86:119">
              <p className="lh-auto">Se connecter</p>
            </div>
          </div>
          <BoutonGoogle onSucces={(p) => void suiteConnexionGoogle(navigate, p, 'entree')} />
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
