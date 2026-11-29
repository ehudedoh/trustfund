// FI-26 · Score insuffisant · 72 % · iOS — généré depuis Figma (nœud 200:8688), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgV2IconShieldCheck from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import imgV2IconSparkle from '../../assets/figma/v2-icon-sparkle-59f889d7.svg';
import imgPwaV2IcCamera from '../../assets/figma/pwa-v2-ic-camera-84d73dd5.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { dossiersService } from '../../services/dossiers';
import { useState } from 'react';
import { trancheAVerser } from '../../services/vues';
import { CarteScore } from '../../components/ui/CarteScore';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi26ScoreInsuffisant72IOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = etat.dossiers.find((x) => x.id === courantService.dossier());
  const t = trancheAVerser(d);
  const [insiste, setInsiste] = useState(false);
  const scoreOk = t?.score !== undefined && t.score >= 80;
  useActions({
    // sous 80 % le versement reste bloqué (cahier des charges)
    '200:8782': () => (scoreOk ? navigate('/financier/fi-24') : setInsiste(true)),
    '200:8784': () => {
      if (d) void dossiersService.demanderComplement(d.id, `Preuves complémentaires demandées pour la tranche ${t?.index ?? ''} (score ${t?.score ?? '—'} %).`, compte?.id);
      navigate('/financier/fi-18');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="200:8688" data-name="FI-26 · Score insuffisant · 72 % · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="200:8689" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I200:8689;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I200:8689;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I200:8689;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:8752" data-name="Parcours · Score insuffisant · 72 %">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10419" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:8753" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:8754" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:8754;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:8754;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:8760">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8762">
            {scoreOk ? 'Score suffisant' : 'Score insuffisant'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:10420" data-name="Zone centrale · Contenu">
          <CarteScore
            score={t?.score}
            legende={scoreOk ? 'Seuil atteint · versement possible.' : 'Versement bloqué sous 80 %.'}
          />
          <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shrink-0 w-full" data-node-id="200:8764" data-name="Versement bloqué">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8765" data-name="V2 / icon/shield-check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconShieldCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8767" data-name="Détail">
              <p
                className={`font-logo font-bold leading-[21px] relative shrink-0 text-[15px] w-full ${scoreOk ? 'text-[#15803d]' : 'text-[color:var(--color\/danger,#b91c1c)]'}`}
                data-node-id="200:8768"
                data-erreur={!scoreOk && insiste ? '1' : undefined}
              >
                {scoreOk ? 'Versement possible' : 'Versement bloqué'}
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8769">
                {scoreOk
                  ? 'Le seuil de confiance est atteint pour cette tranche.'
                  : 'Aucune tranche ne peut être versée sous le seuil de confiance.'}
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8770" data-name="Éléments du score">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8771" data-name="V2 / icon/sparkle">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconSparkle} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8773" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8774">
                Éléments du score
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8775">
                Preuves et explications à consulter.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8776" data-name="Décision possible">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8777" data-name="PWA v2 / ic / camera">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCamera} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8779" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8780">
                Décision possible
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8781">
                Demander des preuves complémentaires ou refuser l’étape.
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10421" data-name="Zone basse · Actions">
          {scoreOk ? (
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8782" data-name="PWA v2 / Bouton pill">
              <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:8782;86:117">
                <p className="lh-auto">Autoriser le versement</p>
              </div>
            </div>
          ) : (
            <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8782" data-name="PWA v2 / Bouton pill">
              <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="I200:8782;86:123">
                <p className="lh-auto">Autoriser le versement</p>
              </div>
            </div>
          )}
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8784" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:8784;86:119">
              <p className="lh-auto">Demander un complément</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
