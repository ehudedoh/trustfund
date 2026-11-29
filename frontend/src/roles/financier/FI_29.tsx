// FI-29 · Dossiers à examiner · iOS — généré depuis Figma (nœud 200:8982), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcFolderOn from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { formatFcfa } from '../../services/format';
import { aExaminer, structureDe } from '../../services/vues';
import { EtatVide } from '../../components/ui/EtatVide';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi29DossiersAExaminerIOs() {
  const navigate = useNavigate();
  const { etat } = useSessionApp();
  const liste = aExaminer(etat).map((d) => ({ id: d.id, objet: d.objet, detail: `${structureDe(etat, d)} · ${formatFcfa(d.montantDemande)} · ${d.id}` }));
  const ouvrir = (id: string) => {
    courantService.ouvrirDossier(id);
    navigate('/financier/fi-21');
  };
  useActions({ 'name:PWA v2 / Bouton pill': () => liste[0] && ouvrir(liste[0].id) });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="200:8982" data-name="FI-29 · Dossiers à examiner · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="200:8983" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I200:8983;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I200:8983;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I200:8983;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px px-[20px] py-[16px] relative w-full" data-node-id="200:9046" data-name="Parcours · Dossiers à examiner">
        <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:9047" data-name="Marque">
          <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:9048" data-name="PWA v2 / Logo header">
            <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:9048;164:9287" data-name="Logo / Icône">
              <div className="absolute inset-[21%]" data-node-id="I200:9048;164:9287;46:130" data-name="Group">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:9054">
            TrustFund
          </p>
        </div>
        <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:9056">
          Dossiers à examiner
        </p>
        <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:9057">
          Demandes de financement de votre structure.
        </p>
        {liste.length === 0 && (<EtatVide titre="Aucune demande à examiner" texte="Les nouvelles demandes des bénéficiaires apparaîtront ici." bouton="Retour à l’accueil" onClick={() => navigate('/financier/fi-18')} />)}
{liste.map((it) => (<div key={it.id} onClick={() => ouvrir(it.id)} role="button" style={{ cursor: 'pointer' }} className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:9058" data-name="Événement EventMatech">
          <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:9059" data-name="PWA v2 / ic/folder-on">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcFolderOn} />
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:9061" data-name="Détail">
            <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:9062">
              {it.objet}
            </p>
            <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:9063">
              {it.detail}
            </p>
          </div>
        </div>))}
        
        
        <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:9076" data-name="PWA v2 / Bouton pill">
          <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:9076;86:117">
            <p className="lh-auto">Ouvrir une demande</p>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
