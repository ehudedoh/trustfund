// FI-24 · Autoriser le versement · iOS — généré depuis Figma (nœud 148:3085), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-16aa087f.svg';
import imgV2IconShieldCheck from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import imgPwaV2IcClock from '../../assets/figma/pwa-v2-ic-clock-ae7d8148.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { formatFcfa } from '../../services/format';
import { useEffect, useState } from 'react';
import { usePreuves } from '../../app/usePreuves';
import { preuvesService } from '../../services/preuves';
import { formatDateFr } from '../../services/format';
import { aVerser, nomFournisseur, trancheAVerser } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi24AutoriserLeVersementIOs() {
  const navigate = useNavigate();
  const { etat } = useSessionApp();
  const d = etat.dossiers.find((x) => x.id === courantService.dossier() && trancheAVerser(x)) ?? aVerser(etat)[0];
  const t = trancheAVerser(d);
  const conversion = t?.conversion;
  const preuves = usePreuves(d?.id);
  const litige = Boolean(d?.litige && !d.litige.traiteLe);
  const bloque = !t || litige || t.score === undefined || t.score < 80 || !conversion;
  const [erreurConv, setErreurConv] = useState(false);
  useEffect(() => {
    if (d) courantService.ouvrirDossier(d.id);
  }, [d]);
  const voirPhoto = async () => {
    const p = preuves[0];
    if (!p) return;
    const url = await preuvesService.url(p.id);
    if (url) window.open(url, '_blank');
  };
  useActions({
    '200:8684': () => {
      if (!d || !t) return;
      if (litige) return navigate('/financier/fi-28');
      if (t.score === undefined || t.score < 80) return navigate('/financier/fi-26');
      if (!conversion) return setErreurConv(true);
      navigate('/financier/fi-27');
    },
    '200:8686': voirPhoto,
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="148:3085" data-name="FI-24 · Autoriser le versement · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="148:3086" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I148:3086;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I148:3086;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I148:3086;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:8654" data-name="Parcours · Autoriser le versement">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10416" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:8655" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:8656" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:8656;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:8656;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:8662">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8664">
            Autoriser le versement
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8665">
            Décision du financier · paiement direct au fournisseur.
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:10417" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8666" data-name="Tranche et destinataire">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8667" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8669" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8670">
                Tranche et destinataire
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8671">
                {t && d ? `${formatFcfa(t.montant)} · ${nomFournisseur(etat, d) || 'fournisseur à préciser'} · ${d.id}` : 'Aucune tranche à verser.'}
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8672" data-name="Score de confiance · 86 %">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8673" data-name="V2 / icon/shield-check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconShieldCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8675" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8676">
                {t?.score === undefined ? 'Score de confiance · non défini' : `Score de confiance · ${t.score} %`}
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8677">
                Seuil requis : 80 % · consulter les éléments d’explication.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8678" data-name="Conversion FCFA / USDC">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8679" data-name="PWA v2 / ic / clock">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClock} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8681" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8682" data-erreur={erreurConv ? "1" : undefined}>
                Conversion FCFA / USDC
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8683">
                {conversion ? `Source ${conversion.source} · 1 USDC = ${conversion.taux} FCFA · fixé le ${formatDateFr(conversion.date)}` : 'Le paiement reste bloqué sans la source, le taux, la date et le moment de fixation.'}
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10418" data-name="Zone basse · Actions">
          {bloque ? (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8684" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="I200:8684;86:123">
              <p className="lh-auto">Versement indisponible</p>
            </div>
          </div>) : (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8684" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:8652;86:117">
              <p className="lh-auto">{'Autoriser le versement'}</p>
            </div>
          </div>)}
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8686" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:8686;86:119">
              <p className="lh-auto">Consulter les preuves</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
