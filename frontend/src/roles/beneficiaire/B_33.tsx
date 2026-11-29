// B-33 · Recherche fournisseurs · iOS — généré depuis Figma (nœud 160:2818), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgV2IconStorefront from '../../assets/figma/v2-icon-storefront-563e3ec6.svg';
import imgIcHouse from '../../assets/figma/ic-house-644ca74e.svg';
import imgIcFolder from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { EtatVide } from '../../components/ui/EtatVide';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B33RechercheFournisseursIOs() {
  const navigate = useNavigate();
  const { etat } = useSessionApp();
  const filtre = courantService.lire().filtre;
  const contient = (t: string, q?: string) => !q || t.toLocaleLowerCase('fr-FR').includes(q.toLocaleLowerCase('fr-FR'));
  const liste = etat.comptes
    .filter((c) => c.role === 'fournisseur' && c.statutInscription === 'valide')
    .filter((c) => contient(`${c.nomFournisseur ?? ''} ${c.activite ?? ''} ${c.structure}`, filtre?.motCle) && contient(`${c.zoneIntervention ?? ''} ${c.ville}`, filtre?.zone))
    .map((c) => ({
      id: c.id,
      titre: `${c.nomFournisseur || c.structure} · validé`,
      detail: [c.activite, c.zoneIntervention || c.ville, 'profil validé'].filter(Boolean).join(' · '),
    }));
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="160:2818" data-name="B-33 · Recherche fournisseurs · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="160:2819" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I160:2819;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I160:2819;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I160:2819;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:23313" data-name="Annuaire · mot-clé et zone">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9686" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:23314" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:23315" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:23315;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:23315;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:23316">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:23318">
            Trouver un fournisseur
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:23319">
            {filtre ? [filtre.motCle && `Mot-clé : ${filtre.motCle}`, filtre.zone && `zone : ${filtre.zone}`].filter(Boolean).join(' · ') : `Annuaire validé · ${liste.length} fournisseur${liste.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:9687" data-name="Zone centrale · Contenu">
          {liste.length === 0 && (filtre ? (<EtatVide titre="Aucun fournisseur trouvé" texte="Aucun fournisseur validé ne correspond à ces filtres." bouton="Modifier les filtres" onClick={() => navigate('/beneficiaire/b-34')} />) : (<EtatVide titre="Aucun fournisseur validé pour l’instant" texte="Vous pouvez contacter un fournisseur sans compte avec son numéro." bouton="Saisir un numéro" onClick={() => navigate('/beneficiaire/b-28')} />))}
{liste.map((it) => (<div key={it.id} onClick={() => courantService.ouvrirFournisseur(it.id)} className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:23320" data-name="Ets Kodjovi Agro">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:23321" data-name="V2 / icon/storefront">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconStorefront} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:23322" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:23323">
                {it.titre}
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:23324">
                {it.detail}
              </p>
            </div>
          </div>))}
          
          
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9688" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:23335" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:23335;86:117">
              <p className="lh-auto">Filtrer la recherche</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:23336" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:23336;86:119">
              <p className="lh-auto">Utiliser un numéro externe</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="160:2928" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I160:2928;239:11386" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I160:2928;86:11" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I160:2928;210:8753" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I160:2928;86:14">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I160:2928;86:15" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I160:2928;210:8755" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I160:2928;86:19" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I160:2928;86:20" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I160:2928;210:8757" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I160:2928;86:23" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I160:2928;210:8759" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I160:2928;86:27" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I160:2928;210:8761" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
