// FI-21 · Examiner la demande · iOS — généré depuis Figma (nœud 148:2916), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcFolderOn from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgV2IconSparkle from '../../assets/figma/v2-icon-sparkle-59f889d7.svg';
import imgPwaV2IcCamera from '../../assets/figma/pwa-v2-ic-camera-84d73dd5.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { formatFcfa } from '../../services/format';
import { useEffect } from 'react';
import { usePreuves } from '../../app/usePreuves';
import { preuvesService } from '../../services/preuves';
import { formatDateFr } from '../../services/format';
import { ETAPES, aExaminer, structureDe } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi21ExaminerLaDemandeIOs() {
  const navigate = useNavigate();
  const { etat } = useSessionApp();
  const d = etat.dossiers.find((x) => x.id === courantService.dossier() && x.etape === 'demande' && !x.refus) ?? aExaminer(etat)[0];
  const preuves = usePreuves(d?.id);
  useEffect(() => {
    if (!d) navigate('/financier/fi-29', { replace: true });
    else courantService.ouvrirDossier(d.id);
  }, [d, navigate]);
  const voirPhoto = async () => {
    const p = preuves[0];
    if (!p) return;
    const url = await preuvesService.url(p.id);
    if (url) window.open(url, '_blank');
  };
  useActions({ '200:8577': voirPhoto });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="148:2916" data-name="FI-21 · Examiner la demande · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="148:2917" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I148:2917;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I148:2917;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I148:2917;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:8553" data-name="Parcours · Examiner la demande">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10407" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:8554" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:8555" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:8555;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:8555;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:8561">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8563">
            Examiner la demande
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8564">
            {d ? `Dossier ${d.id} · étape ${ETAPES[d.etape]}` : ''}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:10408" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8565" data-name="Demande de la structure">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8566" data-name="PWA v2 / ic/folder-on">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcFolderOn} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8568" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8569">
                Demande de la structure
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8570">
                {d ? `${structureDe(etat, d)} · ${formatFcfa(d.montantDemande)} demandés` : ''}
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8571" data-name="Résumé confirmé">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8572" data-name="V2 / icon/sparkle">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconSparkle} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8574" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8575">
                Résumé confirmé
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8576">
                {d?.resumeEchange || 'Objet, quantités, prix, délais et accord du fournisseur à consulter.'}
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8577" data-name="Preuve de la demande">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8578" data-name="PWA v2 / ic / camera">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCamera} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8580" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8581">
                Preuve de la demande
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8582">
                {preuves.length ? `${preuves.length} photo${preuves.length > 1 ? 's' : ''} prise${preuves.length > 1 ? 's' : ''} dans l’application · ${formatDateFr(preuves[0].captureLe)}` : 'Aucune photo jointe.'}
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10409" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8583" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:8583;86:117">
              <p className="lh-auto">Valider et fixer les tranches</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8585" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:8585;86:119">
              <p className="lh-auto">Refuser la demande</p>
            </div>
          </div>
          {d && (
            <button type="button" onClick={() => { courantService.ouvrirDossier(d.id); navigate('/financier/litige'); }} className="flex h-[52px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[16px] font-medium text-[var(--color\/brand,#6d28d9)]">
              Ouvrir un litige
            </button>
          )}
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
