// FI-18 · Accueil · iOS — généré depuis Figma (nœud 148:2701), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcBell from '../../assets/figma/pwa-v2-ic-bell-ff83d07f.svg';
import imgIllustrationCoffre from '../../assets/figma/illustration-coffre.png';
import imgPwaV2IcHouse from '../../assets/figma/pwa-v2-ic-house-52b4e8cd.svg';
import imgPwaV2IcClipboardMuted from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-e259bc59.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useSessionApp } from '../../app/sessionContext';
import { useActions } from '../../app/actions';
import { useNavigate } from 'react-router-dom';
import { PhotoProfil } from '../../components/ui/PhotoProfil';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { BadgeNotif, notifsNonLues } from '../../components/ui/BadgeNotif';
import { initiales } from '../../services/format';
import { aExaminer, aVerser, dossiersPourRecap, fondsFinancier, historiqueCompte, majuscules } from '../../services/vues';
import { courantService } from '../../services/courant';
import { EtatVide } from '../../components/ui/EtatVide';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi18AccueilIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const ini = initiales(compte?.prenom ?? '', compte?.nom ?? '');
  const f = fondsFinancier(etat, compte ?? ({ id: '', ville: '' } as never));
  const histo = compte ? historiqueCompte(etat, compte.id, 4) : [];
  const livraisons = compte ? dossiersPourRecap(etat, compte.id).slice(0, 4) : [];
  const nNonLues = notifsNonLues(etat.notifications, compte?.id);
  useActions({
    '148:2724': () => navigate('/financier/compte/informations'),
    '148:2715': () => navigate('/financier/fi-25'),
    '148:2729': () => navigate('/financier/recharger'),
    // « Valider un décaissement » : la prochaine tranche à verser, sinon la prochaine demande à examiner
    '148:2730': () => {
      const v = aVerser(etat)[0];
      if (v) {
        courantService.ouvrirDossier(v.id);
        return navigate('/financier/fi-24');
      }
      const ex = aExaminer(etat)[0];
      if (ex) courantService.ouvrirDossier(ex.id);
      navigate(ex ? '/financier/fi-21' : '/financier/fi-29');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="148:2701" data-name="FI-18 · Accueil · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="148:2702" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I148:2702;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I148:2702;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I148:2702;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px pb-[8px] px-[20px] overflow-x-clip overflow-y-auto relative w-full" data-node-id="148:2706" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="148:2707" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="148:2708" data-name="Frame">
            <LogoMarque size={28} />
          </div>
          <div className="relative shrink-0 size-[36px]" data-node-id="148:2715" data-name="Notif">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="148:2716" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="148:2717" data-name="PWA v2 / ic / bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
              </div>
            </div>
            <BadgeNotif count={nNonLues} />
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="148:2720" data-name="Frame">
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start lh-auto overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="148:2721" data-name="Frame">
            <p className="font-sans font-medium not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="148:2722">
              {`BONJOUR, ${majuscules(compte?.prenom ?? '')}`}
            </p>
            <p className="font-logo font-bold relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)]" data-node-id="148:2723">
              VOS FONDS
            </p>
          </div>
          <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[24px] shrink-0 size-[48px]" data-node-id="148:2724" data-name="Frame">
<PhotoProfil photoId={compte?.photoProfilId} />
            {!compte?.photoProfilId && (
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="148:2725">
              <p className="lh-auto">{ini}</p>
            </div>
            )}
          </div>
        </div>
        <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[28px] shrink-0 w-full" data-node-id="148:2726" data-name="Carte coffre">
          <div className="[word-break:break-word] flex max-w-full flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[1px] uppercase pr-[48px]" data-node-id="148:2727">
            <p className="lh-auto">Fonds en séquestre</p>
          </div>
          <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[34px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[-0.68px] whitespace-nowrap" data-node-id="148:2728">
            {f.sequestre}
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#4b5563] text-[12px] whitespace-pre" data-node-id="148:2729">{f.ligne}</p>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex h-[44px] items-center justify-center overflow-clip relative rounded-[999px] shadow-[0px_4px_10px_0px_var(--role\/shadow-20,rgba(109,40,217,0.2))] shrink-0 w-full" data-node-id="148:2730" data-name="Frame">
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="148:2731">
              <p className="lh-auto">Valider un décaissement</p>
            </div>
          </div>
          <div className="absolute left-[281px] size-[44px] top-[20px]" data-node-id="243:9965" data-name="Illustration coffre">
            <img alt="" className="absolute inset-0 size-full object-contain" src={imgIllustrationCoffre} />
          </div>
        </div>
        <div className="[word-break:break-word] content-stretch flex gap-[8px] items-start lh-auto not-italic overflow-clip relative shrink-0 w-full" data-node-id="148:2732" data-name="Frame">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip p-[20px] relative rounded-[20px] self-stretch shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] whitespace-nowrap" data-node-id="148:2733" data-name="Frame">
            <p className="font-sans font-medium relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] tracking-[1px] uppercase" data-node-id="148:2734">
              Engagés
            </p>
            <p className="font-sans font-bold relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)]" data-node-id="148:2735">
              {f.engage}
            </p>
            <p className="font-sans font-normal relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="148:2736">
              {f.programmes}
            </p>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip p-[20px] relative rounded-[20px] self-stretch shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]" data-node-id="148:2737" data-name="Frame">
            <p className="font-sans font-medium relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] tracking-[1px] uppercase whitespace-nowrap" data-node-id="148:2738">
              Décaissés
            </p>
            <p className="font-sans font-bold relative shrink-0 text-[17px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2739">
              {f.decaisse}
            </p>
            <p className="font-sans font-normal min-w-full relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="148:2740">
              {f.jour}
            </p>
          </div>
        </div>
        <div className="bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="246:10740" data-name="Carte · Évolution du portefeuille (aperçu)">
          <div className="[word-break:break-word] content-stretch flex font-sans font-semibold items-center justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="246:10741" data-name="Frame">
            <p className="relative shrink-0 text-[#6b7280] text-[11px] tracking-[1px]" data-node-id="246:10742">
              ÉVOLUTION DU PORTEFEUILLE
            </p>
            <p className="relative shrink-0 text-[12px] text-[color:var(--role\/primary,#6d28d9)]" data-node-id="246:10743">
              Voir l’analytique →
            </p>
          </div>
          <div className="content-stretch flex items-end justify-between overflow-clip relative shrink-0 w-full" data-node-id="246:10744" data-name="Barres · décaissements par mois">
            <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10745" data-name="Barre · Juin">
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[10px] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10746" style={{ height: f.mois[0].hauteur }} data-name="Valeur 0.9 M" />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10747">
                {f.mois[0].libelle}
              </p>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10748" data-name="Barre · Juil.">
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[13px] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10749" style={{ height: f.mois[1].hauteur }} data-name="Valeur 1.2 M" />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10750">
                {f.mois[1].libelle}
              </p>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10751" data-name="Barre · Août">
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[8px] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10752" style={{ height: f.mois[2].hauteur }} data-name="Valeur 0.8 M" />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10753">
                {f.mois[2].libelle}
              </p>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10754" data-name="Barre · Sept.">
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[16px] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10755" style={{ height: f.mois[3].hauteur }} data-name="Valeur 1.5 M" />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10756">
                {f.mois[3].libelle}
              </p>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10757" data-name="Barre · Oct.">
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[20px] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10758" style={{ height: f.mois[4].hauteur }} data-name="Valeur 1.9 M" />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10759">
                {f.mois[4].libelle}
              </p>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10760" data-name="Barre · Nov.">
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[20px] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10761" style={{ height: f.mois[5].hauteur }} data-name="Valeur 1.85 M" />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10762">
                {f.mois[5].libelle}
              </p>
            </div>
          </div>
        </div>
        <div className="flex w-full items-center justify-between">
          <p className="font-logo text-[16px] font-bold text-[#111827]">Livraisons</p>
          <button type="button" onClick={() => navigate('/financier/recap')} className="text-[13px] font-medium text-[var(--role\/primary,#6d28d9)]">
            Voir le récap
          </button>
        </div>
        {livraisons.length === 0 && (
          <p className="w-full rounded-[20px] bg-white px-[16px] py-[14px] text-[13px] text-[#4b5563] shadow-[0px_4px_16px_rgba(0,0,0,0.05)]">
            Le récit des livraisons — versements, messages, appels — apparaîtra ici.
          </p>
        )}
        {livraisons.map((d) => {
          const fait = d.etape === 'livre' || d.etape === 'cloture';
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => { courantService.ouvrirDossier(d.id); navigate('/financier/recap'); }}
              className="flex w-full items-center gap-[12px] rounded-[20px] bg-white px-[16px] py-[14px] text-left shadow-[0px_4px_16px_rgba(0,0,0,0.05)]"
            >
              <span className={`flex size-[28px] shrink-0 items-center justify-center rounded-full text-[13px] text-white ${fait ? 'bg-[#22C93A]' : 'bg-[#6D28D9]'}`}>{fait ? '✓' : '·'}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-[#111827]">{d.objet}</span>
                <span className="block truncate text-[12px] text-[#6b7280]">{fait ? 'Livraison faite' : 'En cours'} · {d.id}</span>
              </span>
            </button>
          );
        })}
        <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2741">
          Mouvements récents
        </p>
        {histo.length === 0 && (<EtatVide titre="Aucun mouvement pour l’instant" texte="Dépôts et décaissements apparaîtront ici." bouton="Voir les demandes" onClick={() => navigate('/financier/fi-29')} />)}
{histo.map((it) => (it.negatif ? (<div className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex gap-[8px] items-center not-italic overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="148:2742" key={it.id} onClick={() => it.ref && courantService.ouvrirTx(it.ref)} data-name="Ligne · Décaissement TF-2026-0142">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px overflow-clip relative" data-node-id="148:2743" data-name="Frame">
            <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="148:2744">
              {it.titre}
            </p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-pre" data-node-id="148:2745">{it.detail}</p>
          </div>
          <div className="flex flex-col font-sans font-bold justify-center leading-[0] relative shrink-0 text-[13px] text-[color:var(--color\/danger,#b91c1c)] text-center whitespace-nowrap" data-node-id="148:2746">
            <p className="lh-auto">{it.montant ?? ''}</p>
          </div>
        </div>) : (<div className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex gap-[8px] items-center not-italic overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full whitespace-nowrap" data-node-id="148:2747" key={it.id} onClick={() => it.ref && courantService.ouvrirTx(it.ref)} data-name="Ligne · Dépôt séquestre">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px overflow-clip relative" data-node-id="148:2748" data-name="Frame">
            <p className="font-sans font-semibold relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="148:2749">
              {it.titre}
            </p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="148:2750">
              {it.detail}
            </p>
          </div>
          <div className="flex flex-col font-sans font-bold justify-center leading-[0] relative shrink-0 text-[13px] text-[color:var(--color\/brand,#6d28d9)] text-center" data-node-id="148:2751">
            <p className="lh-auto">{it.montant ?? ''}</p>
          </div>
        </div>)))}
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center overflow-clip pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="148:2752" data-name="Tab bar Financier · Accueil">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-[361px]" data-node-id="239:11395" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="148:2753" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2754" data-name="PWA v2 / ic / house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="148:2756">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2757" data-name="Tab · Transactions">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2758" data-name="PWA v2 / ic / clipboard-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboardMuted} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="148:2761" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="148:2762" data-name="Centre">
              <div className="overflow-clip relative shrink-0 size-[24px]" data-node-id="148:2763" data-name="PWA v2 / ic / plus-blanc">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPlusBlanc} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2765" data-name="Tab · Rapports">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2766" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="148:2769" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="148:2770" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
