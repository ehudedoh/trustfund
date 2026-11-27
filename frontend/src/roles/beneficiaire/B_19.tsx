// B-19 · Nouvelle demande · Étape 1/4 · iOS — généré depuis Figma (nœud 95:198), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcHouse from '../../assets/figma/ic-house-eb76b2d4.svg';
import imgIcFolder from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { demandeService } from '../../services/demande';
import { useState } from 'react';
import { Saisie, SaisieTexte } from '../../components/ui/Saisie';
import { montantAffiche, montantSaisi } from '../../services/format';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B19NouvelleDemandeEtape14IOs() {
  const navigate = useNavigate();
  const { compte } = useSessionApp();
  const [v, setV] = useState(() => demandeService.lire(compte?.id ?? ''));
  const [err, setErr] = useState<Record<string, boolean>>({});
  const maj = (cle: 'objet' | 'montant' | 'quartier' | 'description') => (x: string) =>
    setV((p) => {
      const n = { ...p, [cle]: x };
      if (compte) demandeService.ecrire(compte.id, n);
      return n;
    });
  useActions({
    'name:Btn · Continuer': () => {
      const e = { objet: !v.objet.trim(), montant: !(Number(v.montant) > 0), quartier: !v.quartier.trim(), description: !v.description.trim() };
      setErr(e);
      if (Object.values(e).some(Boolean) || !compte) return;
      demandeService.ecrire(compte.id, v);
      navigate('/beneficiaire/b-20');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:198" data-name="B-19 · Nouvelle demande · Étape 1/4 · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:199" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:199;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:199;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:199;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="95:203" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9648" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:204" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="95:205" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8849" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:214" data-name="Frise">
            <div className="[word-break:break-word] content-stretch flex items-start justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:215" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[13px] text-[color:var(--color\/text,#111827)]" data-node-id="95:216">
                Objet
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:217">
                1 sur 4
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center justify-center overflow-clip relative shrink-0 w-full" data-node-id="95:218" data-name="Frame">
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:219" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/on-brand,white)] text-center whitespace-nowrap" data-node-id="95:220">
                  <p className="lh-auto">1</p>
                </div>
              </div>
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:221" data-name="Rectangle" />
              <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:222" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="95:223">
                  <p className="lh-auto">2</p>
                </div>
              </div>
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:224" data-name="Rectangle" />
              <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:225" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="95:226">
                  <p className="lh-auto">3</p>
                </div>
              </div>
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[2px] relative rounded-[1px] shrink-0 w-[16px]" data-node-id="95:227" data-name="Rectangle" />
              <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:228" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="95:229">
                  <p className="lh-auto">4</p>
                </div>
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[34px] relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:230">
            Nouvelle demande
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="95:231">
            Décrivez le besoin à financer pour le dossier.
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:9649" data-name="Zone centrale · Contenu">
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="95:232" data-name="Champ · Objet">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:233" data-erreur={(err.objet) ? "1" : undefined}>
              {err.objet ? 'Objet · obligatoire' : 'Objet'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="95:234" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="95:235" valeur={v.objet} onValeur={maj('objet')} aria-label="Objet" placeholder="Semences et engrais – saison 2" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="95:236" data-name="Champ · Montant demandé">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:237" data-erreur={(err.montant) ? "1" : undefined}>
              {err.montant ? 'Montant demandé · montant en FCFA' : 'Montant demandé'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="95:238" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-bold lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="95:239" valeur={montantAffiche(v.montant)} onValeur={(x) => maj('montant')(montantSaisi(v.montant, x))} inputMode="numeric" aria-label="Montant demandé" placeholder="1 250 000 FCFA" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="95:240" data-name="Champ · Quartier / livraison">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:241" data-erreur={(err.quartier) ? "1" : undefined}>
              {err.quartier ? 'Quartier / livraison · obligatoire' : 'Quartier / livraison'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="95:242" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="95:243" valeur={v.quartier} onValeur={maj('quartier')} aria-label="Quartier / livraison" placeholder="Agoè-Nyivé, Lomé" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="95:244" data-name="Champ · Description">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:245" data-erreur={(err.description) ? "1" : undefined}>
              {err.description ? 'Description · obligatoire' : 'Description'}
            </p>
            <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col items-start overflow-clip p-[20px] relative rounded-[16px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:246" data-name="Frame">
              <SaisieTexte className="[word-break:break-word] font-sans font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:247" valeur={v.description} onValeur={maj('description')} aria-label="Description" placeholder="Achat de semences certifiées et d’engrais pour 1,2 ha de maraîchage à Agoè." />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9650" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="95:249" data-name="Btn · Continuer">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:249;86:117">
              <p className="lh-auto">Continuer</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:251" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:251;239:11388" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:251;86:53" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:251;210:8773" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:251;86:57" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:251;210:8775" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:251;86:61" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:251;86:62" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:251;210:8777" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:251;86:65" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:251;210:8779" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:251;86:69" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:251;210:8781" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
