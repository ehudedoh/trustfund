// B-29 · Résumé à relire · iOS — généré depuis Figma (nœud 95:953), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcFolderOn from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgPwaV2IcClock from '../../assets/figma/pwa-v2-ic-clock-6e3a3618.svg';
import imgV2IconSparkle from '../../assets/figma/v2-icon-sparkle-59f889d7.svg';
import imgIcHouse from '../../assets/figma/ic-house-644ca74e.svg';
import imgIcFolder from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { useState } from 'react';
import { SaisieTexte } from '../../components/ui/Saisie';
import { demandeService } from '../../services/demande';
import { echangeService, lireCible, proposerResume, refBeneficiaire } from '../../services/echange';
import { contactService, filAvant } from '../../services/contact';
import { formatFcfa } from '../../services/format';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B29ResumeARelireIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const ref = compte ? refBeneficiaire(etat, compte.id, courantService.dossier()) ?? `b:${compte.id}` : '';
  const c = lireCible(etat, ref);
  const description = c?.dossierId
    ? etat.dossiers.find((x) => x.id === c.dossierId)?.description ?? ''
    : compte ? demandeService.lire(compte.id).description : '';
  const proposition = c ? proposerResume(c, description) : { objet: '', prix: '' };
  const [v, setV] = useState(() => ({
    objet: c?.resume.objet || proposition.objet || c?.objet || '',
    prix: c?.resume.prix || proposition.prix || (c?.montant ? formatFcfa(c.montant) : ''),
  }));
  const [edition, setEdition] = useState(() => !c?.resume.objet);
  const [erreur, setErreur] = useState('');
  const modifiable = !c?.dossierId || etat.dossiers.find((x) => x.id === c.dossierId)?.etape === 'demande';
  useActions({
    '200:4720': () => {
      if (!modifiable) return setErreur('Le dossier est en cours : le résumé joint ne peut plus être modifié.');
      setErreur('');
      setEdition(true);
    },
    '200:4722': () => {
      if (!compte) return;
      if (!v.objet.trim() || !v.prix.trim()) return setErreur('Complétez l’objet, les quantités, le prix et le délai.');
      if (!c?.fournisseurId && !c?.fournisseurExterneTel) return setErreur('Choisissez d’abord le fournisseur dans l’annuaire.');
      if (!c && ref.startsWith('b:')) demandeService.ecrire(compte.id, {});
      echangeService.rediger(ref, { objet: v.objet.trim(), prix: v.prix.trim() });
      echangeService.demanderConfirmation(ref);
      if (c?.fournisseurId || c?.fournisseurExterneTel)
        contactService.envoyerSms({
          fil: c.dossierId ?? filAvant(compte.id, c.fournisseurId, c.fournisseurExterneTel),
          dossierId: c.dossierId,
          deId: compte.id,
          versId: c.fournisseurId,
          texte: `Résumé à confirmer : ${v.objet.trim()} · ${v.prix.trim()}`,
        });
      setEdition(false);
      navigate('/beneficiaire/b-30');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:953" data-name="B-29 · Résumé à relire · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:954" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:954;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:954;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:954;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:4690" data-name="Parcours · Résumé à relire">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9677" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:4691" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:4692" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:4692;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:4692;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:4698">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4700">
            Résumé à relire
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4701" data-erreur={(erreur) ? "1" : undefined}>
            {erreur || (c?.resume.objet ? 'Les parties doivent être informées de la production du résumé.' : 'Proposition préparée à partir de la demande. Relisez et corrigez avant de l’envoyer. Les parties en sont informées.')}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:9678" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4702" data-name="Objet et quantités">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4703" data-name="PWA v2 / ic/folder-on">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcFolderOn} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4705" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4706">
                Objet et quantités
              </p>
              {edition ? (<SaisieTexte className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4707" valeur={v.objet} onValeur={(x) => setV((p) => ({ ...p, objet: x }))} aria-label="Objet et quantités" placeholder="Achat de semences et engrais · quantités à confirmer avec le fournisseur" />) : (<p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4707">
                {v.objet}
              </p>)}
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4708" data-name="Prix et délai convenus">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4709" data-name="PWA v2 / ic / clock">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcClock} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4711" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4712">
                Prix et délai convenus
              </p>
              {edition ? (<SaisieTexte className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4713" valeur={v.prix} onValeur={(x) => setV((p) => ({ ...p, prix: x }))} aria-label="Prix et délai convenus" placeholder="1 250 000 FCFA · date et conditions à vérifier" />) : (<p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4713">
                {v.prix}
              </p>)}
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4714" data-name="Correction du résumé">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4715" data-name="V2 / icon/sparkle">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconSparkle} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4717" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4718">
                Correction du résumé
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4719">
                Modifiez toute erreur avant de demander la confirmation du fournisseur.
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9679" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:4720" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:4720;86:117">
              <p className="lh-auto">Modifier le résumé</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:4722" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:4722;86:119">
              <p className="lh-auto">Demander confirmation</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:1002" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:1002;239:11386" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I95:1002;86:11" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1002;210:8753" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:1002;86:14">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1002;86:15" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1002;210:8755" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:1002;86:19" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:1002;86:20" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:1002;210:8757" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1002;86:23" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1002;210:8759" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1002;86:27" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1002;210:8761" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
