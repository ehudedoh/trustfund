// F-24 · Commandes reçues · iOS — généré depuis Figma (nœud 143:1193), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcBell from '../../assets/figma/pwa-v2-ic-bell-ff83d07f.svg';
import imgPwaV2IcHouseMuted from '../../assets/figma/pwa-v2-ic-house-muted-4782ff01.svg';
import imgPwaV2IcClipboard from '../../assets/figma/pwa-v2-ic-clipboard-2810c326.svg';
import imgPwaV2IcTruckMuted from '../../assets/figma/pwa-v2-ic-truck-muted-a02be048.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { EtatVide } from '../../components/ui/EtatVide';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { formatFcfa } from '../../services/format';
import { resumesPourFournisseur } from '../../services/echange';
import { statutCommande } from '../../services/vues';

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

export default function F24CommandesRecuesIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const resumes = compte ? resumesPourFournisseur(etat, compte.id) : [];
  const commandes = [
    ...resumes.map((c) => ({ id: c.ref, ref: c.ref, dossierId: undefined as string | undefined, litige: false, titre: `${etat.comptes.find((x) => x.id === c.beneficiaireId)?.structure ?? 'Bénéficiaire'}  ·  ${c.objet}`, detail: [c.quartier, c.montant ? formatFcfa(c.montant) : ''].filter(Boolean).join('  ·  '), statut: 'À préparer', date: c.resume.date ?? '' })),
    ...etat.dossiers
      .filter((d) => d.fournisseurId === compte?.id && !d.refus)
      .map((d) => ({ id: d.id, ref: `d:${d.id}`, dossierId: d.id as string | undefined, litige: Boolean(d.litige && !d.litige.traiteLe), titre: `${d.id}  ·  ${d.objet}`, detail: [d.quartier, formatFcfa(d.montantValide ?? d.montantDemande)].join('  ·  '), statut: statutCommande(d) as string, date: d.creeLe })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const ouvrir = (c: (typeof commandes)[number]) => {
    if (c.dossierId) courantService.ouvrirDossier(c.dossierId);
    courantService.maj({ resume: c.ref });
    navigate(c.litige ? '/fournisseur/f-36' : '/fournisseur/f-25');
  };
  // le clic de ligne (ci-dessus) remplace le lien fixe du prototype
  useActions({ '143:1214': () => undefined });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:1193" data-name="F-24 · Commandes reçues · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:1194" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:1194;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:1194;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:1194;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="143:1198" data-name="Contenu">
        <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:1199" data-name="En-tête">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="143:1200" data-name="Frame">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:3077" data-name="Logo">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:3077;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I164:3077;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:1206">
              TrustFund
            </p>
          </div>
          <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="143:1207" data-name="Notif">
            <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="143:1208" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[18px]" data-node-id="143:1209" data-name="PWA v2 / ic / bell">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcBell} />
              </div>
            </div>
          </div>
        </div>
        <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="143:1212">
          Commandes
        </p>
        <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="143:1213">
          Demandes imputées aux dossiers TrustFund, à préparer ou livrer.
        </p>
        {commandes.length === 0 && (<EtatVide titre="Aucune commande pour l’instant" texte="Les commandes des bénéficiaires apparaîtront ici dès qu’un résumé vous sera envoyé." bouton="Compléter ma boutique" onClick={() => navigate('/fournisseur/f-21')} />)}
{commandes.map((it) => (<div key={it.id} onClick={() => ouvrir(it)} role="button" style={{ cursor: 'pointer' }} className="bg-[var(--color\/surface,white)] content-stretch flex items-center justify-between overflow-clip px-[20px] py-[16px] relative rounded-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="143:1214" data-name="Ligne · TF-2026-0142  ·  Semences tomate">
          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="143:1215" data-name="Frame">
            <p className="font-sans font-semibold min-w-full relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-[min-content] whitespace-pre-wrap" data-node-id="143:1216">{it.titre}</p>
            <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-pre" data-node-id="143:1217">{it.detail}</p>
          </div>
          {(it.statut) === 'En route' ? (<div className="bg-[#fff1e0] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9996" data-name="Badge · En route">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#b45309] text-[12px] whitespace-nowrap" data-node-id="I242:9996;241:9973">
              En route
            </p>
          </div>) : (it.statut) === 'Livrée' ? (<div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9998" data-name="Badge · Livrée">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I242:9998;241:9971">
              Livrée
            </p>
          </div>) : (it.statut) === 'Payée' ? (<div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:10000" data-name="Badge · Payée">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I242:10000;241:9971">
              Payée
            </p>
          </div>) : (<div className="bg-[#fff1e0] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9994" data-name="Badge · À préparer">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#b45309] text-[12px] whitespace-nowrap" data-node-id="I242:9994;241:9973">
              À préparer
            </p>
          </div>)}
        </div>))}
        
        
        
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="143:1234" data-name="PWA v2 / Tab bar Fournisseur / Commandes">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I143:1234;239:11392" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1234;141:815" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1234;141:816" data-name="PWA v2 / ic / house-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouseMuted} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I143:1234;141:819" data-name="Tab · Commandes">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1234;141:820" data-name="PWA v2 / ic / clipboard">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboard} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:1234;141:822">
              <p className="lh-auto">Commandes</p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I143:1234;141:823" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I143:1234;141:824" data-name="Centre">
              <PwaV2IcPlusBlanc className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1234;141:827" data-name="Tab · Livraison">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1234;141:828" data-name="PWA v2 / ic / truck-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcTruckMuted} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1234;141:831" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1234;141:832" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
