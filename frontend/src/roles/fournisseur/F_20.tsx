// F-20 · Accueil · iOS — généré depuis Figma (nœud 143:899), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcBell from '../../assets/figma/pwa-v2-ic-bell-ff83d07f.svg';
import imgIllustrationCoffre from '../../assets/figma/illustration-coffre-acd498e6.svg';
import imgPwaV2IcClipboard from '../../assets/figma/pwa-v2-ic-clipboard-8e42faa0.svg';
import imgPwaV2IcPackage from '../../assets/figma/pwa-v2-ic-package-ab7699d3.svg';
import imgPwaV2IcTruck from '../../assets/figma/pwa-v2-ic-truck-3f5e8adb.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-16aa087f.svg';
import imgPwaV2IcHouse from '../../assets/figma/pwa-v2-ic-house-52b4e8cd.svg';
import imgPwaV2IcClipboardMuted from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgPwaV2IcTruckMuted from '../../assets/figma/pwa-v2-ic-truck-muted-a02be048.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useSessionApp } from '../../app/sessionContext';
import { useActions } from '../../app/actions';
import { useNavigate } from 'react-router-dom';
import { PhotoProfil } from '../../components/ui/PhotoProfil';
import { initiales } from '../../services/format';
import { boutiqueFournisseur, majuscules } from '../../services/vues';
import { EtatVide } from '../../components/ui/EtatVide';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function PwaV2IcPlusBlanc({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-node-id="141:780" data-name="PWA v2 / ic / plus-blanc">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPlusBlanc} />
    </div>
  );
}

export default function F20AccueilIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const ini = initiales(compte?.prenom ?? '', compte?.nom ?? '');
  const bout = compte ? boutiqueFournisseur(etat, compte) : { ventes: '0 FCFA', ligne: '', largeur: 0, commandes: [] };
  useActions({ '143:922': () => navigate('/fournisseur/compte/informations') });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:899" data-name="F-20 · Accueil · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:900" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:900;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:900;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:900;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px pb-[16px] pt-[8px] px-[20px] overflow-x-clip overflow-y-auto relative w-full" data-node-id="143:904" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:905" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="143:906" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:3057" data-name="Logo">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:3057;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I164:3057;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:912">
              TrustFund
            </p>
          </div>
          <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="143:913" data-name="Notif">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="143:914" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="143:915" data-name="PWA v2 / ic / bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:918" data-name="Frame">
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start lh-auto overflow-clip relative shrink-0 whitespace-nowrap" data-node-id="143:919" data-name="Frame">
            <p className="font-sans font-medium not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="143:920">
              {`BONJOUR, ${majuscules(compte?.prenom ?? '')}`}
            </p>
            <p className="font-logo font-bold relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)]" data-node-id="143:921">
              VOTRE BOUTIQUE
            </p>
          </div>
          <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[24px] shrink-0 size-[48px]" data-node-id="143:922" data-name="Frame">
<PhotoProfil photoId={compte?.photoProfilId} />
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="143:923">
              <p className="lh-auto">{ini}</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[28px] shrink-0 w-full" data-node-id="143:930" data-name="Carte ventes">
          <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[1px] uppercase w-[245px]" data-node-id="143:931">
            <p className="lh-auto">Ventes du mois</p>
          </div>
          <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[34px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[-0.68px] whitespace-nowrap" data-node-id="143:932">
            {bout.ventes}
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#4b5563] text-[12px] whitespace-pre" data-node-id="143:933">{bout.ligne}</p>
          <div className="bg-white h-[8px] overflow-clip relative rounded-[4px] shrink-0 w-full" data-node-id="143:934" data-name="Frame">
            <div className="absolute bg-[var(--role\/primary,#6d28d9)] h-[8px] left-0 rounded-[4px] top-0 w-[200px]" data-node-id="143:935" style={{ width: `${bout.largeur}%` }} data-name="Rectangle" />
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex h-[44px] items-center justify-center overflow-clip relative rounded-[999px] shadow-[0px_4px_10px_0px_var(--role\/shadow-20,rgba(109,40,217,0.2))] shrink-0 w-full" data-node-id="143:936" data-name="Frame">
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="143:937">
              <p className="lh-auto">Voir les commandes</p>
            </div>
          </div>
          <div className="absolute left-[281px] size-[44px] top-[20px]" data-node-id="243:9945" data-name="Illustration coffre">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIllustrationCoffre} />
          </div>
        </div>
        <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:938" data-name="Frame">
          <div className="content-stretch flex flex-col gap-[8px] items-center justify-center overflow-clip relative shrink-0 w-[80px]" data-node-id="143:939" data-name="Action · Commandes">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="143:940" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="143:941" data-name="PWA v2 / ic / clipboard">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboard} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:943">
              Commandes
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center justify-center overflow-clip relative shrink-0 w-[80px]" data-node-id="143:944" data-name="Action · Catalogue">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="143:945" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="143:946" data-name="PWA v2 / ic / package">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPackage} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:948">
              Inscription
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center justify-center overflow-clip relative shrink-0 w-[80px]" data-node-id="143:949" data-name="Action · Livraison">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="143:950" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="143:951" data-name="PWA v2 / ic / truck">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcTruck} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:953">
              Livraison
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center justify-center overflow-clip relative shrink-0 w-[80px]" data-node-id="143:954" data-name="Action · Paiements">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="143:955" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="143:956" data-name="PWA v2 / ic / wallet">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:958">
              Paiements
            </p>
          </div>
        </div>
        <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:959">
          Commandes récentes
        </p>
        {bout.commandes.length === 0 && (<EtatVide titre="Aucune commande pour l’instant" texte="Les commandes de vos clients apparaîtront ici." bouton="Compléter ma boutique" onClick={() => navigate('/fournisseur/compte/informations')} />)}
{bout.commandes.map((it) => (<div key={it.id} className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="143:960" data-name="Ligne · TF-2026-0142  ·  Semences tomate">
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="143:961" data-name="Frame">
            <p className="font-sans font-semibold min-w-full relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-[min-content] whitespace-pre-wrap" data-node-id="143:962">{it.titre}</p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-pre" data-node-id="143:963">{it.detail}</p>
          </div>
          {it.statut === 'À préparer' ? (<div className="bg-[#fff1e0] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9994" data-name="Badge · À préparer">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#b45309] text-[12px] whitespace-nowrap" data-node-id="I242:9994;241:9973">
              À préparer
            </p>
          </div>) : it.statut === 'En route' ? (<div className="bg-[#fff1e0] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9996" data-name="Badge · En route">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#b45309] text-[12px] whitespace-nowrap" data-node-id="I242:9996;241:9973">
              En route
            </p>
          </div>) : it.statut === 'Livrée' ? (<div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9998" data-name="Badge · Livrée">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I242:9998;241:9971">
              Livrée
            </p>
          </div>) : (<div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:10000" data-name="Badge · Payée">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I242:10000;241:9971">
              Payée
            </p>
          </div>)}
        </div>))}
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="143:965" data-name="PWA v2 / Tab bar Fournisseur / Accueil">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I143:965;239:11391" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I143:965;141:794" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:965;141:795" data-name="PWA v2 / ic / house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:965;141:797">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:965;141:798" data-name="Tab · Commandes">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:965;141:799" data-name="PWA v2 / ic / clipboard-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboardMuted} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I143:965;141:802" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I143:965;141:803" data-name="Centre">
              <PwaV2IcPlusBlanc className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:965;141:806" data-name="Tab · Livraison">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:965;141:807" data-name="PWA v2 / ic / truck-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcTruckMuted} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:965;141:810" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:965;141:811" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
