// B-06 · Choix du rôle · iOS — généré depuis Figma (nœud 86:328), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcCheck from '../../assets/figma/ic-check-6d48433a.svg';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { BoutonGoogle } from '../../components/ui/BoutonGoogle';
import { comptesService } from '../../services/comptes';
import { cheminAuth, fluxService } from '../../services/flux';
import type { Role } from '../../data/types';
import { suiteConnexionGoogle } from './googleSuite';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B06ChoixDuRoleIOs() {
  const navigate = useNavigate();
  const [choix, setChoix] = useState<Role | null>(null);
  const [lie, setLie] = useState(() => comptesService.inscription()?.email ?? '');
  useActions({
    'name:Rôle · Bénéficiaire': () => setChoix('beneficiaire'),
    'name:Rôle · Fournisseur': () => setChoix('fournisseur'),
    'name:Rôle · Financier': () => setChoix('financier'),
    'name:Btn · Continuer': () => {
      if (!choix) return;
      comptesService.demarrerInscription(choix);
      fluxService.definir('inscription');
      navigate(cheminAuth(choix, 7));
    },
    '86:328': () => undefined,
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="86:328" data-name="B-06 · Choix du rôle · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="86:329" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:329;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:329;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:329;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="86:333" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[16px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9619" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="86:334" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="86:335" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8809" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="86:344" data-name="Frise">
            <div className="[word-break:break-word] content-stretch flex items-start justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="86:345" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[13px] text-[color:var(--color\/text,#111827)]" data-node-id="86:346">
                Rôle
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="86:347">
                2 sur 3
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center justify-center overflow-clip relative shrink-0 w-full" data-node-id="86:348" data-name="Frame">
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="86:349" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8811" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[18px]" data-node-id="86:352" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="86:353" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/on-brand,white)] text-center whitespace-nowrap" data-node-id="86:354">
                  <p className="lh-auto">2</p>
                </div>
              </div>
              <div className="bg-[var(--role\/soft,#ede7fb)] h-[2px] relative rounded-[1px] shrink-0 w-[18px]" data-node-id="86:355" data-name="Rectangle" />
              <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="86:356" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="86:357">
                  <p className="lh-auto">3</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start justify-center min-h-px relative w-full" data-node-id="216:9620" data-name="Zone centrale · Contenu">
          <p className="font-logo font-bold leading-[38px] relative shrink-0 text-[32px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="86:358">
            Vous êtes ?
          </p>
          <p className="font-sans font-normal lh-auto not-italic relative shrink-0 text-[14px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="86:359">
            Le parcours s’adapte à votre rôle.
          </p>
          {choix === 'beneficiaire' ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-col gap-[4px] items-start not-italic overflow-clip p-[20px] relative rounded-[24px] shrink-0 w-full" data-node-id="86:360" data-name="Rôle · Bénéficiaire">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="86:361">Bénéficiaire</p>
            <p className="font-sans font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--role\/soft,#ede7fb)] w-[min-content]" data-node-id="86:362">Coopérative, association ou porteur de projet à Lomé</p>
          </div>) : (<div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[4px] items-start not-italic overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="86:360" data-name="Rôle · Bénéficiaire">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:361">Bénéficiaire</p>
            <p className="font-sans font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="86:362">Coopérative, association ou porteur de projet à Lomé</p>
          </div>)}
          {choix === 'fournisseur' ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-col gap-[4px] items-start not-italic overflow-clip p-[20px] relative rounded-[24px] shrink-0 w-full" data-node-id="86:363" data-name="Rôle · Fournisseur">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="86:364">Fournisseur</p>
            <p className="font-sans font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--role\/soft,#ede7fb)] w-[min-content]" data-node-id="86:365">Commerçant ou prestataire livrant les biens</p>
          </div>) : (<div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[4px] items-start not-italic overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="86:363" data-name="Rôle · Fournisseur">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:364">Fournisseur</p>
            <p className="font-sans font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="86:365">Commerçant ou prestataire livrant les biens</p>
          </div>)}
          {choix === 'financier' ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-col gap-[4px] items-start not-italic overflow-clip p-[20px] relative rounded-[24px] shrink-0 w-full" data-node-id="86:366" data-name="Rôle · Financier">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] whitespace-nowrap" data-node-id="86:367">Financier</p>
            <p className="font-sans font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--role\/soft,#ede7fb)] w-[min-content]" data-node-id="86:368">Bailleur, fonds ou mécène qui dépose les fonds</p>
          </div>) : (<div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[4px] items-start not-italic overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="86:366" data-name="Rôle · Financier">
            <p className="font-sans font-semibold lh-auto relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="86:367">Financier</p>
            <p className="font-sans font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="86:368">Bailleur, fonds ou mécène qui dépose les fonds</p>
          </div>)}
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-name="Zone basse · Actions">{choix ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="86:426" data-name="Btn · Continuer">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I86:426;86:117">
              <p className="lh-auto">Continuer</p>
            </div>
          </div>) : (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-name="Btn · Continuer" aria-disabled="true"><div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap"><p className="lh-auto">Continuer</p></div></div>)}
          <BoutonGoogle
            className="mt-[8px]"
            lie={lie}
            onSucces={(p) => {
              void suiteConnexionGoogle(navigate, p, 'choix').then((suite) => {
                if (suite === 'memorise') setLie(p.email);
              });
            }}
          />
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
