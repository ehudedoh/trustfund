// B-42 · Reçu de paiement (PDF) · iOS — généré depuis Figma (nœud 246:10356), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-4b718927.svg';
import imgIcSucces from '../../assets/figma/ic-succes-3eca97d3.svg';
import imgIcPdf from '../../assets/figma/ic-pdf-8a4d0efe.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { useEffect } from 'react';
import { dossierBeneficiaire } from '../../services/vues';
import { partagerRecu, recuBeneficiaire, telechargerRecu, tranchePayee } from '../../services/recu';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

type PwaV2BoutonPillProps = {
  className?: string;
  label?: string;
  style?: "Primaire" | "Secondaire";
};

function PwaV2BoutonPill({ className, label = "Continuer", style = "Primaire" }: PwaV2BoutonPillProps) {
  const isSecondaire = style === "Secondaire";
  return (
    <div className={className || `content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] w-[345px] ${isSecondaire ? "bg-white border-[#ddd6fe] border-[1.5px] border-solid" : String.raw`bg-[var(--role\/primary,#6d28d9)] drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))]`}`} id={isSecondaire ? "node-86_118" : "node-86_116"}>
      {style === "Primaire" && (
        <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="86:117">
          <p className="lh-auto">{label}</p>
        </div>
      )}
      {isSecondaire && (
        <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[#111827] text-[16px] text-center whitespace-nowrap" data-node-id="86:119">
          <p className="lh-auto">{label}</p>
        </div>
      )}
    </div>
  );
}

function PwaV2BarreDetatIOs({ className }: { className?: string }) {
  return (
    <div className={className || "h-[62px] relative w-[393px]"} data-node-id="86:3" data-name="PWA v2 / Barre d’état iOS">
      <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[#111827] text-[17px] top-[22px] whitespace-nowrap" data-node-id="86:4">
        9:41
      </p>
      <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="86:5" data-name="Dynamic Island" />
      <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[#111827] text-[12px] top-[26px] whitespace-pre" data-node-id="86:6">{`5G  ●●●●`}</p>
    </div>
  );
}

export default function B42RecuDePaiementPdfIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierBeneficiaire(etat, compte.id, courantService.dossier()) : undefined;
  const t = tranchePayee(d, courantService.lire().tranche);
  const r = d && t ? recuBeneficiaire(etat, d, t) : undefined;
  useEffect(() => {
    if (compte && !r) navigate('/beneficiaire/b-24', { replace: true });
  }, [compte, r, navigate]);
  useActions({
    'name:Btn · Télécharger le reçu (PDF)': () => r && telechargerRecu(r, 'beneficiaire'),
    'name:Btn · Partager le reçu': () => r && void partagerRecu(r, 'beneficiaire'),
    '246:10393': () => r && telechargerRecu(r, 'beneficiaire'),
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="246:10356" data-name="B-42 · Reçu de paiement (PDF) · iOS">
      <PwaV2BarreDetatIOs className="h-[62px] relative shrink-0 w-[393px]" />
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="246:10361" data-name="Contenu">
        <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0 w-full" data-node-id="246:10362" data-name="En-tête">
          <div className="bg-white content-stretch flex items-center justify-center overflow-clip relative rounded-[18px] shrink-0 size-[36px]" data-node-id="246:10363" data-name="Retour">
            <div className="relative shrink-0 size-[20px]" data-node-id="246:10364" data-name="ic/caret-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
            </div>
          </div>
          <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#111827] text-[16px] whitespace-nowrap" data-node-id="246:10366">
            Reçu de paiement
          </p>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="246:10367" data-name="Succès">
          <div className="relative shrink-0 size-[64px]" data-node-id="246:10368" data-name="ic/succès">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcSucces} />
          </div>
          <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[#111827] text-[24px] text-center whitespace-nowrap" data-node-id="246:10371">
            {r?.titre ?? ''}
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[#4b5563] text-[13px] text-center w-[min-content]" data-node-id="246:10372">
            Le paiement est validé sur Solana. Votre reçu PDF est prêt.
          </p>
        </div>
        <div className="bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="246:10373" data-name="Aperçu du reçu">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="246:10374" data-name="Tête du reçu">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] tracking-[1px] whitespace-nowrap" data-node-id="246:10375">
              {`REÇU N° ${r?.numero ?? ''}`}
            </p>
            <div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="246:10376" data-name="Badge · Payé">
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I246:10376;241:9971">
                Payé
              </p>
            </div>
          </div>
          <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[34px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[-0.68px] whitespace-nowrap" data-node-id="246:10378">
            {r?.montant ?? ''}
          </p>
          <div className="bg-[#ececf1] h-px relative shrink-0 w-full" data-node-id="246:10379" data-name="Séparateur" />
          <div className="[word-break:break-word] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="246:10380" data-name="Ligne · Dossier">
            <p className="font-sans font-normal relative shrink-0 text-[#6b7280]" data-node-id="246:10381">
              Dossier
            </p>
            <p className="font-sans font-semibold relative shrink-0 text-[#111827] text-right" data-node-id="246:10382">
              {r?.lignes[0][1] ?? ''}
            </p>
          </div>
          <div className="[word-break:break-word] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="246:10383" data-name="Ligne · Fournisseur">
            <p className="font-sans font-normal relative shrink-0 text-[#6b7280]" data-node-id="246:10384">
              Fournisseur
            </p>
            <p className="font-sans font-semibold relative shrink-0 text-[#111827] text-right" data-node-id="246:10385">
              {r?.lignes[1][1] ?? ''}
            </p>
          </div>
          <div className="[word-break:break-word] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="246:10386" data-name="Ligne · Date">
            <p className="font-sans font-normal relative shrink-0 text-[#6b7280]" data-node-id="246:10387">
              Date
            </p>
            <p className="font-sans font-semibold relative shrink-0 text-[#111827] text-right" data-node-id="246:10388">
              {r?.lignes[2][1] ?? ''}
            </p>
          </div>
          <div className="[word-break:break-word] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="246:10389" data-name="Ligne · Transaction Solana">
            <p className="font-sans font-normal relative shrink-0 text-[#6b7280]" data-node-id="246:10390">
              Transaction Solana
            </p>
            <p className="font-sans font-semibold relative shrink-0 text-[#111827] text-right" data-node-id="246:10391">
              {r?.lignes[3][1] ?? ''}
            </p>
          </div>
          <div className="bg-[#ececf1] h-px relative shrink-0 w-full" data-node-id="246:10392" data-name="Séparateur" />
          <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0 w-full" data-node-id="246:10393" data-name="Fichier PDF">
            <div className="relative shrink-0 size-[40px]" data-node-id="246:10394" data-name="ic/pdf">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPdf} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[2px] items-start lh-auto not-italic overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="246:10399" data-name="Frame">
              <p className="font-sans font-semibold relative shrink-0 text-[#111827] text-[13px]" data-node-id="246:10400">
                {r?.fichier ?? ''}
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[#6b7280] text-[12px]" data-node-id="246:10401">
                PDF · 1 page · généré automatiquement
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="246:10402" data-name="Actions">
          <div className="contents" data-name="Btn · Télécharger le reçu (PDF)"><PwaV2BoutonPill className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" label="Télécharger le reçu (PDF)" /></div>
          <div className="contents" data-name="Btn · Partager le reçu"><PwaV2BoutonPill className="bg-white border-[#ddd6fe] border-[1.5px] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" label="Partager le reçu" style="Secondaire" /></div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
