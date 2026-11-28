// B-20 · Nouvelle demande · Étape 2/4 · Pièces · iOS — généré depuis Figma (nœud 95:274), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcCheck from '../../assets/figma/ic-check-6d48433a.svg';
import imgIcCheck1 from '../../assets/figma/ic-check-c62ad8d5.svg';
import imgIcHouse from '../../assets/figma/ic-house-eb76b2d4.svg';
import imgIcFolder from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { demandeService, refBrouillon } from '../../services/demande';
import { useEffect, useRef, useState } from 'react';
import { useCamera } from '../../components/ui/Camera';
import { montantAffiche } from '../../services/format';
import { usePreuves } from '../../app/usePreuves';
import { preuvesService } from '../../services/preuves';
import { redimensionnerImage } from '../../services/idb';
import { afficherTel } from '../../services/format';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B20NouvelleDemandeEtape24PiecesIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const cid = compte?.id ?? '';
  const b = demandeService.lire(cid);
  void etat;
  const preuves = usePreuves(refBrouillon(cid));
  const aDevis = preuves.some((x) => x.id === b.photoDevis);
  const aParcelle = preuves.some((x) => x.id === b.photoParcelle);
  const f = etat.comptes.find((c) => c.id === b.fournisseurId);
  const fournisseurNom = f ? f.nomFournisseur || f.structure : b.fournisseurExterneTel ? afficherTel(b.fournisseurExterneTel) : '';
  const [erreur, setErreur] = useState('');
  const [file, setFile] = useState('');
  const cible = useRef<'devis' | 'parcelle'>('parcelle');
  useEffect(() => {
    if (compte && !b.objet) navigate('/beneficiaire/b-19', { replace: true });
  }, [compte, b.objet, navigate]);
  const camera = useCamera(async (photo) => {
    const blob = await redimensionnerImage(photo, 1280);
    const m = await preuvesService.capturer({ dossierId: refBrouillon(cid), etape: 'demande', blob });
    const ancien = cible.current === 'devis' ? b.photoDevis : b.photoParcelle;
    if (ancien) preuvesService.supprimer(ancien);
    demandeService.ecrire(cid, cible.current === 'devis' ? { photoDevis: m.id } : { photoParcelle: m.id });
    setErreur('');
    setFile(m.enFile ? 'Photo conservée hors connexion. Elle partira au retour du réseau, avec l’heure de la prise.' : '');
  });
  useActions({
    '95:318': () => {
      if (!fournisseurNom) return navigate('/beneficiaire/b-33');
      cible.current = 'devis';
      camera.ouvrir();
    },
    '95:327': () => {
      cible.current = 'parcelle';
      camera.ouvrir();
    },
    'name:Btn · Continuer': () => {
      if (!fournisseurNom) return setErreur('Choisissez d’abord le fournisseur du devis.');
      if (!aDevis || !aParcelle) return setErreur('Prenez les deux photos dans l’application pour continuer.');
      navigate('/beneficiaire/b-21');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:274" data-name="B-20 · Nouvelle demande · Étape 2/4 · Pièces · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:275" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:275;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:275;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:275;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="95:279" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9651" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:280" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="95:281" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8851" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:290" data-name="Frise">
            <div className="[word-break:break-word] content-stretch flex items-start justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:291" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[13px] text-[color:var(--color\/text,#111827)]" data-node-id="95:292">
                Pièces
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:293">
                2 sur 4
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center justify-center overflow-clip relative shrink-0 w-full" data-node-id="95:294" data-name="Frame">
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:295" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8853" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:298" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:299" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/on-brand,white)] text-center whitespace-nowrap" data-node-id="95:300">
                  <p className="lh-auto">2</p>
                </div>
              </div>
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:301" data-name="Rectangle" />
              <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:302" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="95:303">
                  <p className="lh-auto">3</p>
                </div>
              </div>
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:304" data-name="Rectangle" />
              <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:305" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="95:306">
                  <p className="lh-auto">4</p>
                </div>
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[34px] relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:307">
            Preuves de la demande
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="95:308" data-erreur={(erreur) ? "1" : undefined}>
            {erreur || file || 'Photographiez le besoin dans l’application. Le résumé confirmé accompagne la demande.'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:9652" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] items-center overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:318" data-name="Pièce · Devis fournisseur">
            <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[14px] shrink-0 size-[44px]" data-node-id="95:319" data-name="Frame">
              <div className="relative shrink-0 size-[20px]" data-node-id="210:8855" data-name="ic/check">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck1} />
              </div>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="95:322" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:323">
                Devis fournisseur
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full whitespace-pre-wrap" data-node-id="95:324">{fournisseurNom ? `${fournisseurNom}  ·  ${montantAffiche(b.montant)}` : 'Choisir un fournisseur'}</p>
            </div>
            {(aDevis) && (<div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9970" data-name="Badge · Joint">
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I242:9970;241:9971">
                Joint
              </p>
            </div>)}
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] items-center overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:327" data-name="Pièce · Photo de la parcelle">
            <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[14px] shrink-0 size-[44px]" data-node-id="95:328" data-name="Frame">
              <div className="relative shrink-0 size-[20px]" data-node-id="210:8857" data-name="ic/check">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck1} />
              </div>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="95:331" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:332">
                Photo de la parcelle
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="95:333">
                {`${b.quartier.split(',')[0]}, ${aParcelle ? 'horodatée' : 'à photographier'}`}
              </p>
            </div>
            {(aParcelle) && (<div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="242:9972" data-name="Badge · Joint">
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I242:9972;241:9971">
                Joint
              </p>
            </div>)}
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9653" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="95:346" data-name="Btn · Continuer">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:346;86:117">
              <p className="lh-auto">Continuer</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:348" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:348;239:11388" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:348;86:53" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:348;210:8773" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:348;86:57" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:348;210:8775" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:348;86:61" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:348;86:62" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:348;210:8777" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:348;86:65" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:348;210:8779" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:348;86:69" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:348;210:8781" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
      {camera.champ}
    </div>
  );
}
