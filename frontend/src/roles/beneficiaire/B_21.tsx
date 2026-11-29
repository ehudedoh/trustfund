// B-21 · Nouvelle demande · Étape 3/4 · Récapitulatif · iOS — généré depuis Figma (nœud 95:371), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcCheck from '../../assets/figma/ic-check-6d48433a.svg';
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
import { montantAffiche } from '../../services/format';
import { usePreuves } from '../../app/usePreuves';
import { afficherTel } from '../../services/format';
import { courantService } from '../../services/courant';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B21NouvelleDemandeEtape34RecapitulatifIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const cid = compte?.id ?? '';
  const b = demandeService.lire(cid);
  const nbPhotos = usePreuves(refBrouillon(cid)).filter((x) => x.id === b.photoDevis || x.id === b.photoParcelle).length;
  const f = etat.comptes.find((c) => c.id === b.fournisseurId);
  const fournisseurNom = f ? f.nomFournisseur || f.structure : b.fournisseurExterneTel ? `Sans compte · ${afficherTel(b.fournisseurExterneTel)}` : '';
  const [erreur, setErreur] = useState('');
  const envoye = useRef(false);
  useEffect(() => {
    if (compte && !b.objet && !envoye.current) navigate('/beneficiaire/b-19', { replace: true });
  }, [compte, b.objet, navigate]);
  useActions({
    'name:Btn · Envoyer la demande': () => {
      if (!compte) return;
      if (envoye.current) return;
      if (!fournisseurNom || nbPhotos < 2) return setErreur('Il manque le fournisseur ou une photo : revenez à l’étape 2.');
      envoye.current = true;
      void (async () => {
        try {
          const d = await demandeService.envoyer(compte);
          courantService.ouvrirDossier(d.id);
          navigate('/beneficiaire/b-22');
        } catch (err) {
          envoye.current = false;
          setErreur(err instanceof Error ? err.message : 'Envoi impossible');
        }
      })();
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:371" data-name="B-21 · Nouvelle demande · Étape 3/4 · Récapitulatif · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:372" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:372;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:372;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:372;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="95:376" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9654" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:377" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="95:378" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8859" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:387" data-name="Frise">
            <div className="[word-break:break-word] content-stretch flex items-start justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:388" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[13px] text-[color:var(--color\/text,#111827)]" data-node-id="95:389">
                Récapitulatif
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:390">
                3 sur 4
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center justify-center overflow-clip relative shrink-0 w-full" data-node-id="95:391" data-name="Frame">
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:392" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8861" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:395" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:396" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8863" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:399" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:400" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/on-brand,white)] text-center whitespace-nowrap" data-node-id="95:401">
                  <p className="lh-auto">3</p>
                </div>
              </div>
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:402" data-name="Rectangle" />
              <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:403" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="95:404">
                  <p className="lh-auto">4</p>
                </div>
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[34px] relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:405">
            Récapitulatif
          </p>
        </div>
        <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px not-italic relative w-full" data-node-id="216:9655" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:406" data-name="Frame">
            <p className="font-sans font-medium lh-auto relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:407">
              Demande
            </p>
            <p className="font-sans font-semibold leading-[22px] min-w-full relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] w-[min-content]" data-node-id="95:408">
              {b.objet}
            </p>
            <div className="content-stretch flex items-start justify-between lh-auto overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="95:409" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:410">
                Montant
              </p>
              <p className="font-sans font-bold relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:411">
                {montantAffiche(b.montant)}
              </p>
            </div>
            <div className="content-stretch flex items-start justify-between lh-auto overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="95:412" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:413">
                Livraison
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:414">
                {b.quartier}
              </p>
            </div>
            <div className="content-stretch flex items-start justify-between lh-auto overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="95:415" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:416">
                Fournisseur prévu
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:417">
                {fournisseurNom}
              </p>
            </div>
            <div className="content-stretch flex items-start justify-between lh-auto overflow-clip relative shrink-0 text-[13px] w-full whitespace-nowrap" data-node-id="95:418" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:419">
                Pièces jointes
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:420">
                {[`${nbPhotos} photo${nbPhotos > 1 ? 's' : ''}`, b.resume?.objet ? 'résumé' : ''].filter(Boolean).join(' et ')}
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="95:421" data-name="Frame">
            <p className="font-sans font-medium lh-auto relative shrink-0 text-[11px] whitespace-nowrap" data-node-id="95:422">
              À vérifier avant l’envoi
            </p>
            <p className="font-sans font-normal leading-[18px] min-w-full relative shrink-0 text-[13px] w-[min-content]" data-node-id="95:423" data-erreur={(erreur) ? "1" : undefined}>
              {erreur || (b.resume?.statut === 'confirme' ? 'Le fournisseur a confirmé le résumé. La demande sera examinée par le financier.' : b.resume?.statut === 'desaccord' ? 'Le fournisseur a signalé un désaccord sur le résumé. La demande sera examinée par le financier.' : 'La demande sera examinée par le financier.')}
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9656" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="95:425" data-name="Btn · Envoyer la demande">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:425;86:117">
              <p className="lh-auto">Envoyer la demande</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:427" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:427;239:11388" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:427;86:53" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:427;210:8773" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:427;86:57" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:427;210:8775" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:427;86:61" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:427;86:62" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:427;210:8777" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:427;86:65" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:427;210:8779" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:427;86:69" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:427;210:8781" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
