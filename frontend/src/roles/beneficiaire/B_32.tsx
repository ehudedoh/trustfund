// B-32 · Notifications · iOS — généré depuis Figma (nœud 95:1180), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgIcBell from '../../assets/figma/ic-bell-63f39822.svg';
import imgIcone from '../../assets/figma/icone-f25b3598.svg';
import imgIcone1 from '../../assets/figma/icone-5b84b5e7.svg';
import imgIcone2 from '../../assets/figma/icone-d08b3772.svg';
import imgIcone3 from '../../assets/figma/icone-7f58d4eb.svg';
import imgIcHouse from '../../assets/figma/ic-house-644ca74e.svg';
import imgIcFolder from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { BoutonAlertes } from '../../components/ui/BoutonAlertes';
import { EtatVide } from '../../components/ui/EtatVide';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import type { NotificationLocale } from '../../data/types';
import { notificationsService } from '../../services/historique';
import { cibleNotif, quandNotif, typeNotif } from '../../services/notifs';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B32NotificationsIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const liste = etat.notifications.filter((n) => n.compteId === compte?.id).sort((a, b) => b.date.localeCompare(a.date));
  const ouvrir = (n: NotificationLocale) => {
    notificationsService.marquerLue(n.id);
    if (n.dossierId) courantService.ouvrirDossier(n.dossierId);
    navigate(cibleNotif('beneficiaire', n));
  };
  // le clic de ligne (ci-dessus) remplace le lien fixe du prototype
  useActions({ '148:2208': () => undefined, '148:2218': () => undefined, '148:2228': () => undefined, '148:2238': () => undefined });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:1180" data-name="B-32 · Notifications · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:1181" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:1181;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:1181;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:1181;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="95:1185" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:1186" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="95:1187" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:9340" data-name="Logo">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:9340;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I164:9340;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="95:1193">
              TrustFund
            </p>
          </div>
          <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="95:1194" data-name="Frame">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="95:1195" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="200:9816" data-name="ic/bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBell} />
              </div>
            </div>
          </div>
        </div>
        <p className="[word-break:break-word] font-logo font-bold leading-[34px] relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:1199">
          Notifications
        </p>
        <BoutonAlertes />
        {liste.length === 0 && (<EtatVide titre="Aucune notification pour l’instant" texte="Les étapes de votre dossier vous seront signalées ici." bouton="Voir mon dossier" onClick={() => navigate('/beneficiaire/b-23')} />)}
{liste.map((it) => typeNotif(it) === 'livraison' ? (<div key={it.id} onClick={() => ouvrir(it)} role="button" style={{ cursor: 'pointer' }} className="bg-[var(--color\/surface,white)] content-stretch drop-shadow-[0px_4px_8px_rgba(0,0,0,0.05)] flex gap-[12px] items-center px-[14px] py-[12px] relative rounded-[18px] shrink-0 w-full" data-node-id="148:2208" data-name="Vignette · Livraison">
          <div className="bg-[var(--color\/brand-soft,#ede9fe)] content-stretch flex items-center justify-center overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-node-id="I148:2208;148:2197" data-name="Pastille">
            <div className="relative shrink-0 size-[20px]" data-node-id="I148:2208;148:2198" data-name="Icône">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcone} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px not-italic overflow-clip relative" data-node-id="I148:2208;148:2203" data-name="Textes">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="I148:2208;148:2204">
              {it.titre}
            </p>
            <p className="font-sans font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="I148:2208;148:2205">
              {it.message}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="I148:2208;148:2206">
            {quandNotif(it)}
          </p>
        </div>) : typeNotif(it) === 'paiement' ? (<div key={it.id} onClick={() => ouvrir(it)} role="button" style={{ cursor: 'pointer' }} className="bg-[var(--color\/surface,white)] content-stretch drop-shadow-[0px_4px_8px_rgba(0,0,0,0.05)] flex gap-[12px] items-center px-[14px] py-[12px] relative rounded-[18px] shrink-0 w-full" data-node-id="148:2218" data-name="Vignette · Paiement">
          <div className="bg-[var(--color\/brand-soft,#ede9fe)] content-stretch flex items-center justify-center overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-node-id="I148:2218;148:2187" data-name="Pastille">
            <div className="relative shrink-0 size-[20px]" data-node-id="I148:2218;148:2188" data-name="Icône">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcone1} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px not-italic overflow-clip relative" data-node-id="I148:2218;148:2192" data-name="Textes">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="I148:2218;148:2193">
              {it.titre}
            </p>
            <p className="font-sans font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="I148:2218;148:2194">
              {it.message}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="I148:2218;148:2195">
            {quandNotif(it)}
          </p>
        </div>) : typeNotif(it) === 'succes' ? (<div key={it.id} onClick={() => ouvrir(it)} role="button" style={{ cursor: 'pointer' }} className="bg-[var(--color\/surface,white)] content-stretch drop-shadow-[0px_4px_8px_rgba(0,0,0,0.05)] flex gap-[12px] items-center px-[14px] py-[12px] relative rounded-[18px] shrink-0 w-full" data-node-id="148:2228" data-name="Vignette · Succès">
          <div className="bg-[var(--color\/brand-soft,#ede9fe)] content-stretch flex items-center justify-center overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-node-id="I148:2228;148:2168" data-name="Pastille">
            <div className="relative shrink-0 size-[20px]" data-node-id="I148:2228;148:2169" data-name="Icône">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcone2} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px not-italic overflow-clip relative" data-node-id="I148:2228;148:2172" data-name="Textes">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="I148:2228;148:2173">
              {it.titre}
            </p>
            <p className="font-sans font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="I148:2228;148:2174">
              {it.message}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="I148:2228;148:2175">
            {quandNotif(it)}
          </p>
        </div>) : (<div key={it.id} onClick={() => ouvrir(it)} role="button" style={{ cursor: 'pointer' }} className="bg-[var(--color\/surface,white)] content-stretch drop-shadow-[0px_4px_8px_rgba(0,0,0,0.05)] flex gap-[12px] items-center px-[14px] py-[12px] relative rounded-[18px] shrink-0 w-full" data-node-id="148:2238" data-name="Vignette · Info">
          <div className="bg-[var(--color\/brand-soft,#ede9fe)] content-stretch flex items-center justify-center overflow-clip relative rounded-[20px] shrink-0 size-[40px]" data-node-id="I148:2238;148:2158" data-name="Pastille">
            <div className="relative shrink-0 size-[20px]" data-node-id="I148:2238;148:2159" data-name="Icône">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcone3} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px not-italic overflow-clip relative" data-node-id="I148:2238;148:2163" data-name="Textes">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="I148:2238;148:2164">
              {it.titre}
            </p>
            <p className="font-sans font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="I148:2238;148:2165">
              {it.message}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="I148:2238;148:2166">
            {quandNotif(it)}
          </p>
        </div>))}
        
        
        
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:1226" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:1226;239:11386" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I95:1226;86:11" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1226;210:8753" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:1226;86:14">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1226;86:15" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1226;210:8755" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:1226;86:19" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:1226;86:20" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:1226;210:8757" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1226;86:23" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1226;210:8759" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1226;86:27" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1226;210:8761" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
