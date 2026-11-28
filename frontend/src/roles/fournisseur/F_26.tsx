// F-26 · Photographier l’étape · iOS — généré depuis Figma (nœud 143:1325), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgPwaV2IcPlusBlanc from '../../assets/figma/pwa-v2-ic-plus-blanc-bf86f012.svg';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcFolderOn from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgPwaV2IcCamera from '../../assets/figma/pwa-v2-ic-camera-5e2a5402.svg';
import imgPwaV2IcCamera1 from '../../assets/figma/pwa-v2-ic-camera-84d73dd5.svg';
import imgV2IconShieldCheck from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import imgPwaV2IcHouseMuted from '../../assets/figma/pwa-v2-ic-house-muted-4782ff01.svg';
import imgPwaV2IcClipboardMuted from '../../assets/figma/pwa-v2-ic-clipboard-muted-608bcb15.svg';
import imgPwaV2IcTruck from '../../assets/figma/pwa-v2-ic-truck-8717d865.svg';
import imgPwaV2IcUserMuted from '../../assets/figma/pwa-v2-ic-user-muted-55348eb9.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { useState } from 'react';
import { useCamera } from '../../components/ui/Camera';
import { preuvesService } from '../../services/preuves';
import { redimensionnerImage } from '../../services/idb';
import { dossierFournisseur } from '../../services/vues';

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

export default function F26PhotographierLetapeIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierFournisseur(etat, compte.id, courantService.dossier()) : undefined;
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const camera = useCamera(async (photo) => {
    if (!d) return;
    setEnvoi(true);
    const blob = await redimensionnerImage(photo, 1280);
    const m = await preuvesService.capturer({ dossierId: d.id, etape: d.etape, blob });
    setEnvoi(false);
    courantService.maj({ preuve: m.id });
    navigate(m.enFile ? '/fournisseur/f-28' : '/fournisseur/f-27');
  });
  useActions({
    '200:5254': () => {
      if (!d) return setErreur('Aucune commande confirmée : confirmez d’abord un résumé.');
      if (d.etape === 'cloture') return setErreur('Dossier clôturé : lecture seule.');
      if (d.litige && !d.litige.traiteLe) return setErreur('Dossier gelé par un litige en cours.');
      setErreur('');
      camera.ouvrir();
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:1325" data-name="F-26 · Photographier l’étape · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:1326" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:1326;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:1326;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:1326;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:5224" data-name="Parcours · Photographier l’étape">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10076" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:5225" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:5226" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:5226;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:5226;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:5232">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5234">
            Photographier l’étape
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5235" data-erreur={(erreur) ? "1" : undefined}>
            {erreur || 'Les photos de preuve ne sont pas importées depuis la galerie.'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px overflow-x-clip overflow-y-auto relative w-full" data-node-id="216:10077" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:5236" data-name="Préparation de la commande">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:5237" data-name="PWA v2 / ic/folder-on">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcFolderOn} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:5239" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5240">
                Préparation de la commande
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5241">
                {d ? `${d.id} · étape concernée` : 'Aucune commande en cours'}
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] h-[150px] items-center justify-center overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:23539" data-name="Caméra · autorisation requise">
            <div className="overflow-clip relative shrink-0 size-[40px]" data-node-id="200:23540" data-name="PWA v2 / ic / camera">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCamera} />
            </div>
            <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="200:23542">
              {envoi ? 'Enregistrement de la photo…' : 'Caméra inactive · accès à autoriser'}
            </p>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:5242" data-name="Caméra de l’application">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:5243" data-name="PWA v2 / ic / camera">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCamera1} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:5245" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5246">
                Caméra de l’application
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5247">
                Date et heure réelles enregistrées lors de la prise.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:5248" data-name="Confidentialité">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:5249" data-name="V2 / icon/shield-check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconShieldCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:5251" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:5252">
                Confidentialité
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:5253">
                La photo reste hors blockchain et accessible aux acteurs du dossier.
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10078" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:5254" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:5254;86:117">
              <p className="lh-auto">Ouvrir la caméra</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="143:1379" data-name="PWA v2 / Tab bar Fournisseur / Livraison">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I143:1379;239:11393" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1379;141:836" data-name="Tab · Accueil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1379;141:837" data-name="PWA v2 / ic / house-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcHouseMuted} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1379;141:840" data-name="Tab · Commandes">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1379;141:841" data-name="PWA v2 / ic / clipboard-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClipboardMuted} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I143:1379;141:844" data-name="Tab · Nouveau">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I143:1379;141:845" data-name="Centre">
              <PwaV2IcPlusBlanc className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I143:1379;141:848" data-name="Tab · Livraison">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1379;141:849" data-name="PWA v2 / ic / truck">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcTruck} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:1379;141:851">
              <p className="lh-auto">Livraison</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I143:1379;141:852" data-name="Tab · Profil">
            <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="I143:1379;141:853" data-name="PWA v2 / ic / user-muted">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUserMuted} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
      {camera.champ}
    </div>
  );
}
