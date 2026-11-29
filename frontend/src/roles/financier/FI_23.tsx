// FI-23 · Fixer les tranches · iOS — généré depuis Figma (nœud 148:3028), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-16aa087f.svg';
import imgPwaV2IcFolderOn from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgPwaV2IcCheck from '../../assets/figma/pwa-v2-ic-check-0337d240.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { dossiersService } from '../../services/dossiers';
import { formatFcfa } from '../../services/format';
import { useEffect, useRef, useState } from 'react';
import { Saisie } from '../../components/ui/Saisie';
import { montantAffiche, montantSaisi } from '../../services/format';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi23FixerLesTranchesIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = etat.dossiers.find((x) => x.id === courantService.dossier() && x.etape === 'demande');
  const [total, setTotal] = useState(String(d?.montantDemande ?? ''));
  const [t1, setT1] = useState(String(d ? Math.round((d.montantDemande * 0.6) / 1000) * 1000 : ''));
  const t2 = Math.max(0, Number(total) - Number(t1));
  const [erreur, setErreur] = useState('');
  const fait = useRef(false);
  useEffect(() => {
    if (!d && !fait.current) navigate('/financier/fi-29', { replace: true });
  }, [d, navigate]);
  useActions({
    '200:8652': () => {
      if (!d || !compte) return;
      const T = Number(total), a = Number(t1);
      if (!(T > 0)) return setErreur('Indiquez le montant validé.');
      if (T > d.montantDemande) return setErreur(`Le montant validé dépasse la demande (${formatFcfa(d.montantDemande)}).`);
      if (!(a > 0) || a > T) return setErreur('La tranche 1 doit être comprise entre 1 FCFA et le montant validé.');
      void dossiersService.validerEtFixerTranches(d.id, T, t2 > 0 ? [a, t2] : [a], compte.id).then((r) => {
        if (!r.ok) return setErreur(r.erreur);
        fait.current = true;
        navigate('/financier/fi-24');
      });
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="148:3028" data-name="FI-23 · Fixer les tranches · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="148:3029" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I148:3029;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I148:3029;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I148:3029;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:8621" data-name="Parcours · Fixer les tranches">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10413" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:8622" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:8623" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:8623;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:8623;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:8629">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8631">
            Fixer les tranches
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8632" data-erreur={(erreur) ? "1" : undefined}>
            {erreur || 'Montants définis lors de la validation du dossier.'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:10414" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8633" data-name="Montant validé">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8634" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col font-bold gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8636" data-name="Détail">
              <p className="font-logo leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8637">
                Montant validé
              </p>
              <Saisie className="font-sans leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8638" valeur={montantAffiche(total)} onValeur={(x) => setTotal(montantSaisi(total, x))} inputMode="numeric" aria-label="Montant validé" placeholder="1 250 000 FCFA" />
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8639" data-name="Tranche 1 · 750 000 FCFA">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8640" data-name="PWA v2 / ic/folder-on">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcFolderOn} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8642" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8643">Tranche 1 · <input className="tf-input" inputMode="numeric" aria-label="Tranche 1" style={{ font: 'inherit', color: 'inherit', width: `${Math.max(4, montantAffiche(t1).length)}ch` }} value={montantAffiche(t1)} onChange={(e) => setT1(montantSaisi(t1, e.target.value))} /></p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8644">
                Conditions et preuves à préciser avant le déblocage.
              </p>
            </div>
          </div>
          {(t2 > 0) && (<div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8645" data-name="Tranche 2 · 500 000 FCFA">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8646" data-name="PWA v2 / ic / check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8648" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8649">
                {`Tranche 2 · ${formatFcfa(t2)}`}
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8650">
                Chaque tranche exige preuves et score ≥ 80 %.
              </p>
            </div>
          </div>)}
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10415" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8652" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:8652;86:117">
              <p className="lh-auto">Valider le découpage</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
