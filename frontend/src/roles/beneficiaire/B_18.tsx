// B-18 · Accueil · iOS — généré depuis Figma (nœud 86:906), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgIcBell from '../../assets/figma/ic-bell-63f39822.svg';
import imgIllustrationCoffre from '../../assets/figma/illustration-coffre-acd498e6.svg';
import imgIcFolder from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgIcCamera from '../../assets/figma/pwa-v2-ic-camera-84d73dd5.svg';
import imgIcPath from '../../assets/figma/pwa-v2-ic-pin-8287c7de.svg';
import imgIcDevice from '../../assets/figma/pwa-v2-ic-package-ab7699d3.svg';
import imgIcStore from '../../assets/figma/v2-icon-storefront-563e3ec6.svg';
import imgIcCheck from '../../assets/figma/ic-check-759c04a9.svg';
import imgIcHouse from '../../assets/figma/ic-house-644ca74e.svg';
import imgIcFolder1 from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath1 from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useSessionApp } from '../../app/sessionContext';
import { useActions } from '../../app/actions';
import { useNavigate } from 'react-router-dom';
import { PhotoProfil } from '../../components/ui/PhotoProfil';
import { initiales } from '../../services/format';
import { coffreBeneficiaire, historiqueCompte, majuscules } from '../../services/vues';
import { EtatVide } from '../../components/ui/EtatVide';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B18AccueilIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const ini = initiales(compte?.prenom ?? '', compte?.nom ?? '');
  const coffre = compte ? coffreBeneficiaire(etat, compte) : coffreBeneficiaire({ ...etat, dossiers: [] }, { id: '' } as never);
  const histo = compte ? historiqueCompte(etat, compte.id, 4) : [];
  useActions({ '86:929': () => navigate('/beneficiaire/compte/informations') });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="86:906" data-name="B-18 · Accueil · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="86:907" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:907;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:907;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:907;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px overflow-x-clip overflow-y-auto pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="86:911" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:912" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="86:913" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:9316" data-name="Logo">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:9316;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I164:9316;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:919">
              TrustFund
            </p>
          </div>
          <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="86:920" data-name="Frame">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="86:921" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="200:9794" data-name="ic/bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBell} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:925" data-name="Frame">
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start lh-auto min-w-px overflow-clip relative whitespace-nowrap" data-node-id="86:926" data-name="Frame">
            <p className="font-sans font-medium not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] tracking-[0.96px]" data-node-id="86:927">
              {`BONJOUR, ${majuscules(compte?.prenom ?? '')}`}
            </p>
            <p className="font-logo font-bold relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)]" data-node-id="86:928">
              RAVIE DE VOUS REVOIR
            </p>
          </div>
          <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[24px] shrink-0 size-[48px]" data-node-id="86:929" data-name="Frame">
<PhotoProfil photoId={compte?.photoProfilId} />
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="86:930">
              <p className="lh-auto">{ini}</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[28px] shrink-0 w-full" data-node-id="86:937" data-name="Carte solde">
          <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[1px] uppercase w-[245px]" data-node-id="86:938">
            <p className="lh-auto">Coffre du dossier</p>
          </div>
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:939" data-name="Frame">
            <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[34px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[-0.68px] whitespace-nowrap" data-node-id="86:940">
              {coffre.montant}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#4b5563] text-[12px] whitespace-pre" data-node-id="86:942">{coffre.ligne}</p>
          <div className="bg-white h-[8px] overflow-clip relative rounded-[4px] shrink-0 w-[305px]" data-node-id="86:943" data-name="Frame">
            <div className="absolute bg-[var(--role\/primary,#6d28d9)] h-[8px] left-0 rounded-[4px] top-0 w-[183px]" data-node-id="86:944" style={{ width: `${(305 * coffre.largeur) / 100}px` }} data-name="Rectangle" />
          </div>
          <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[#4b5563] text-[12px] w-[min-content]" data-node-id="86:945">
            {coffre.info}
          </p>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex h-[44px] items-center justify-center overflow-clip relative rounded-[999px] shadow-[0px_4px_10px_0px_var(--role\/shadow-20,rgba(109,40,217,0.2))] shrink-0 w-full" data-node-id="86:946" data-name="Frame">
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="86:947">
              <p className="lh-auto">Nouvelle demande</p>
            </div>
          </div>
          <div className="absolute left-[281px] size-[44px] top-[20px]" data-node-id="243:9925" data-name="Illustration coffre">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIllustrationCoffre} />
          </div>
        </div>
        <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:948" data-name="Frame">
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-[64px]" data-node-id="86:949" data-name="Action · Dossier">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="86:950" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:9796" data-name="ic/folder">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:953">
              Dossier
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-[64px]" data-node-id="86:954" data-name="Action · Preuves">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="86:955" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:9798" data-name="ic/camera">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCamera} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:958">
              Preuves
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-[64px]" data-node-id="86:959" data-name="Action · Suivi">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="86:960" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:9800" data-name="ic/path">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:963">
              Suivi
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-[64px]" data-node-id="86:964" data-name="Action · Catalogue">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="86:965" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:9802" data-name="ic/device">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcDevice} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="86:968">
              Contact
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0 w-[64px]" data-node-id="160:3256" data-name="Action · Fournisseurs">
            <div className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="160:3257" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:9804" data-name="ic/store">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcStore} />
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-medium lh-auto min-w-full not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text,#111827)] text-center w-[min-content]" data-node-id="160:3260">
              Fourniss.
            </p>
          </div>
        </div>
        <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:969">
          Historique
        </p>
        {histo.length === 0 && (<EtatVide titre="Aucune opération pour l’instant" texte="Vos demandes, validations et déblocages apparaîtront ici." bouton="Faire ma première demande" onClick={() => navigate('/beneficiaire/b-19')} />)}
{histo.map((it) => (<div key={it.id} className="bg-[var(--color\/surface,white)] content-stretch flex gap-[8px] items-center overflow-clip px-[20px] py-[16px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="86:970" data-name="Ligne · Tranche 1 débloquée">
          <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[14px] shrink-0 size-[44px]" data-node-id="86:971" data-name="Frame">
            <div className="relative shrink-0 size-[20px]" data-node-id="210:8847" data-name="ic/check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="86:974" data-name="Frame">
            <p className="font-sans font-medium relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="86:975">
              {it.titre}
            </p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full whitespace-pre-wrap" data-node-id="86:976">{it.detail}</p>
          </div>
          {(it.montant) && (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip px-[10px] py-[4px] relative rounded-[20px] shrink-0" data-node-id="86:977" data-name="Frame">
            <div className="[word-break:break-word] flex flex-col font-sans font-bold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="86:978">
              <p className="lh-auto">{it.montant ?? ''}</p>
            </div>
          </div>)}
        </div>))}
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="86:988" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I86:988;239:11386" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I86:988;86:11" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8753" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I86:988;86:14">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I86:988;86:15" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8755" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder1} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I86:988;86:19" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I86:988;86:20" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I86:988;210:8757" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I86:988;86:23" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8759" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath1} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I86:988;86:27" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8761" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
