// F-21 · Inscription fournisseur · iOS — généré depuis Figma (nœud 143:993), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgV2IconStorefront from '../../assets/figma/v2-icon-storefront-563e3ec6.svg';
import imgPwaV2IcFolderOn from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgPwaV2IcPin from '../../assets/figma/pwa-v2-ic-pin-8287c7de.svg';
import imgPwaV2IcUser from '../../assets/figma/pwa-v2-ic-user-b19d0420.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-16aa087f.svg';
import imgPwaV2IcHouse from '../../assets/figma/pwa-v2-ic-house-52b4e8cd.svg';
import imgPwaV2IcClipboardMuted from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgPwaV2IcTruckMuted from '../../assets/figma/pwa-v2-ic-truck-muted-a02be048.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { useState } from 'react';
import { Saisie } from '../../components/ui/Saisie';
import { comptesService } from '../../services/comptes';
import { afficherTel } from '../../services/format';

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

export default function F21InscriptionFournisseurIOs() {
  const navigate = useNavigate();
  const { compte } = useSessionApp();
  const [v, setV] = useState(() => ({
    nomFournisseur: compte?.nomFournisseur ?? compte?.structure ?? '',
    activite: compte?.activite ?? '',
    zoneIntervention: compte?.zoneIntervention ?? '',
    compteSolana: compte?.compteSolana ?? '',
  }));
  const [err, setErr] = useState<Record<string, boolean>>({});
  useActions({
    '200:7944': () => {
      const t = { nomFournisseur: v.nomFournisseur.trim(), activite: v.activite.trim(), zoneIntervention: v.zoneIntervention.trim(), compteSolana: v.compteSolana.trim() };
      const e = { nomFournisseur: !t.nomFournisseur, activite: !t.activite, zoneIntervention: !t.zoneIntervention, compteSolana: Boolean(t.compteSolana) && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(t.compteSolana) };
      setErr(e);
      if (!compte || Object.values(e).some(Boolean)) return;
      comptesService.majCompte(compte.id, { ...t, compteSolana: t.compteSolana || undefined, statutInscription: 'en_attente', motifRefus: undefined });
      navigate('/compte/fournisseur/f-16');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:993" data-name="F-21 · Inscription fournisseur · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:994" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:994;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:994;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:994;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:7902" data-name="Parcours · Inscription fournisseur">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10064" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:7903" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:7904" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:7904;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:7904;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:7910">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:7912">
            Inscription fournisseur
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:7913">
            Votre profil sera vérifié avant publication.
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px overflow-x-clip overflow-y-auto relative w-full" data-node-id="216:10065" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:7914" data-name="Nom du fournisseur">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:7915" data-name="V2 / icon/storefront">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconStorefront} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:7917" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:7918" data-erreur={(err.nomFournisseur) ? "1" : undefined}>
                {err.nomFournisseur ? 'Nom du fournisseur · obligatoire' : 'Nom du fournisseur'}
              </p>
              <Saisie className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:7919" valeur={v.nomFournisseur} onValeur={(x) => setV((p) => ({ ...p, nomFournisseur: x }))} aria-label="nomFournisseur" autoComplete="off" placeholder="Ets Kodjovi Agro" />
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:7920" data-name="Activité">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:7921" data-name="PWA v2 / ic/folder-on">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcFolderOn} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:7923" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:7924" data-erreur={(err.activite) ? "1" : undefined}>
                {err.activite ? 'Activité · obligatoire' : 'Activité'}
              </p>
              <Saisie className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:7925" valeur={v.activite} onValeur={(x) => setV((p) => ({ ...p, activite: x }))} aria-label="activite" autoComplete="off" placeholder="Semences et intrants agricoles" />
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:7926" data-name="Zone d’intervention">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:7927" data-name="PWA v2 / ic / pin">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcPin} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:7929" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:7930" data-erreur={(err.zoneIntervention) ? "1" : undefined}>
                {err.zoneIntervention ? 'Zone d’intervention · obligatoire' : 'Zone d’intervention'}
              </p>
              <Saisie className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:7931" valeur={v.zoneIntervention} onValeur={(x) => setV((p) => ({ ...p, zoneIntervention: x }))} aria-label="zoneIntervention" autoComplete="off" placeholder="Lomé · Agoè-Nyivé" />
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:7932" data-name="Téléphone">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:7933" data-name="PWA v2 / ic / user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUser} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:7935" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:7936">
                Téléphone
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:7937">
                {afficherTel(compte?.telephone ?? '')}
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:7938" data-name="Compte Solana · facultatif">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:7939" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:7941" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:7942" data-erreur={(err.compteSolana) ? "1" : undefined}>
                {err.compteSolana ? 'Compte Solana · adresse invalide' : 'Compte Solana · facultatif'}
              </p>
              <Saisie className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:7943" valeur={v.compteSolana} onValeur={(x) => setV((p) => ({ ...p, compteSolana: x }))} aria-label="compteSolana" autoComplete="off" placeholder="Non renseigné" />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10066" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:7944" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:7944;86:117">
              <p className="lh-auto">Soumettre mon inscription</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="143:1040" data-name="PWA v2 / Tab bar Fournisseur / Accueil">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I143:1040;239:11391" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I143:1040;141:794" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1040;141:795" data-name="PWA v2 / ic / house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:1040;141:797">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1040;141:798" data-name="Tab · Commandes">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1040;141:799" data-name="PWA v2 / ic / clipboard-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboardMuted} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I143:1040;141:802" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I143:1040;141:803" data-name="Centre">
              <PwaV2IcPlusBlanc className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1040;141:806" data-name="Tab · Livraison">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1040;141:807" data-name="PWA v2 / ic / truck-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcTruckMuted} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1040;141:810" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1040;141:811" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
