// B-23 · Suivi du dossier · iOS — généré depuis Figma (nœud 95:521), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgIcBell from '../../assets/figma/ic-bell-63f39822.svg';
import imgIcCheck from '../../assets/figma/ic-check-6d48433a.svg';
import imgIcHouse from '../../assets/figma/ic-house-eb76b2d4.svg';
import imgIcFolder from '../../assets/figma/ic-folder-fd3d5c41.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { EtatVide } from '../../components/ui/EtatVide';
import { formatDateFr, formatFcfa } from '../../services/format';
import { dossierBeneficiaire, heureLome, suiviLivraisonBeneficiaire } from '../../services/vues';
import { ContactDansApp } from '../../components/ui/ContactDansApp';
import { WidgetLivraison } from '../../components/ui/WidgetLivraison';
import { StepperLivraison } from '../../components/ui/StepperLivraison';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B23SuiviDuDossierIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierBeneficiaire(etat, compte.id, courantService.dossier()) : undefined;
  const livraison = compte ? suiviLivraisonBeneficiaire(etat, compte) : undefined;
  const [contact, setContact] = useState<'appel' | 'sms' | null>(null);
  const faite = livraison?.phase === 'livree';
  const ORDRE = ['demande', 'valide', 'paye', 'livre', 'cloture'];
  const idx = d ? (d.refus ? 1 : ORDRE.indexOf(d.etape)) : -1;
  const etape = (i: number) => (i < idx ? 'fait' : i === idx ? 'courant' : 'avenir');
  const [etat_0, etat_1, etat_2, etat_3] = [0, 1, 2, 3].map(etape);
  useActions(d ? { '95:541': () => { courantService.ouvrirDossier(d.id); navigate('/beneficiaire/b-24'); } } : {});
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:521" data-name="B-23 · Suivi du dossier · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-full" data-node-id="95:522" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:522;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:522;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:522;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="95:526" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[16px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9660" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:527" data-name="En-tête">
            <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="95:528" data-name="Frame">
              <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="164:9322" data-name="Logo">
                <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I164:9322;164:9287" data-name="Logo / Icône">
                  <div className="absolute inset-[21%]" data-node-id="I164:9322;164:9287;46:130" data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                  </div>
                </div>
              </div>
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] whitespace-nowrap" data-node-id="95:534">
                TrustFund
              </p>
            </div>
            <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="95:535" data-name="Frame">
              <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="95:536" data-name="Frame">
                <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="200:9808" data-name="ic/bell">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBell} />
                </div>
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[34px] relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:540">
            {faite ? 'Livraison faite' : 'Suivi en direct'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start justify-center min-h-px relative w-full" data-node-id="216:9661" data-name="Zone centrale · Contenu">
          {livraison && d && livraison.dossierId === d.id && (
            <>
              <WidgetLivraison
                suivi={livraison}
                labelSuivre="Voir le dossier"
                onSuivre={() => { courantService.ouvrirDossier(d.id); navigate('/beneficiaire/b-24'); }}
                onConstater={() => { courantService.ouvrirDossier(d.id); navigate('/beneficiaire/b-31'); }}
                onAppeler={livraison.partenaire.telephone ? () => setContact('appel') : undefined}
                onSms={livraison.partenaire.telephone ? () => setContact('sms') : undefined}
              />
              {!faite && <StepperLivraison suivi={livraison} />}
            </>
          )}
          {d ? (<div className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start lh-auto not-italic overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:541" data-name="Frame">
            <p className="font-sans font-medium relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] tracking-[1px] uppercase whitespace-nowrap" data-node-id="95:542">
              {d?.id ?? ''}
            </p>
            <p className="font-sans font-extrabold relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] tracking-[-0.56px] whitespace-nowrap" data-node-id="95:543">
              {formatFcfa(d?.montantValide ?? d?.montantDemande ?? 0)}
            </p>
            <p className="font-sans font-normal min-w-full relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-[min-content]" data-node-id="95:544" data-erreur={(d?.litige && !d.litige.traiteLe) ? "1" : undefined}>
              {d ? (d.litige && !d.litige.traiteLe ? `${d.objet}  ·  gelé par un litige` : d.objet) : ''}
            </p>
          </div>) : (<EtatVide titre="Aucun dossier pour l’instant" texte="Votre demande de financement et son suivi apparaîtront ici." bouton="Faire ma première demande" onClick={() => navigate('/beneficiaire/b-19')} />)}
          {(d) && (<div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="95:545" data-name="Frame">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:546">
              Parcours du dossier
            </p>
            <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0 w-full" data-node-id="95:547" data-name="Soumis">
              {(etat_0) === 'fait' ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:548" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8875" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>) : (etat_0) === 'courant' ? (<div className="bg-[var(--role\/primary,#6d28d9)] relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:556" data-name="Frame" />) : (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:563" data-name="Frame" />)}
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="95:551" data-name="Frame">
                <p className="font-sans font-medium relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:552">
                  Demandé
                </p>
                <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full whitespace-pre-wrap" data-node-id="95:553">{d ? `${formatDateFr(d.creeLe)}  ·  ${heureLome(d.creeLe)}` : ''}</p>
              </div>
              {(etat_0) === 'fait' ? (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:554">
                Fait
              </p>) : (etat_0) === 'courant' ? (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[10px] shrink-0" data-node-id="95:560" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="95:561">
                  <p className="lh-auto">Maintenant</p>
                </div>
              </div>) : (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:567">
                À venir
              </p>)}
            </div>
            <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0 w-full" data-node-id="95:555" data-name="En revue">
              {(etat_1) === 'fait' ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:548" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8875" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>) : (etat_1) === 'courant' ? (<div className="bg-[var(--role\/primary,#6d28d9)] relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:556" data-name="Frame" />) : (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:563" data-name="Frame" />)}
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="95:557" data-name="Frame">
                <p className="font-sans font-medium relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:558">
                  Validé
                </p>
                <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="95:559" data-erreur={(d?.refus) ? "1" : undefined}>
                  {d?.refus ? `Refusée · ${d.refus.motif}` : 'Accepté par le financier'}
                </p>
              </div>
              {(etat_1) === 'fait' ? (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:554">
                Fait
              </p>) : (etat_1) === 'courant' ? (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[10px] shrink-0" data-node-id="95:560" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="95:561">
                  <p className="lh-auto">Maintenant</p>
                </div>
              </div>) : (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:567">
                À venir
              </p>)}
            </div>
            <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0 w-full" data-node-id="95:562" data-name="Complément demandé">
              {(etat_2) === 'fait' ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:548" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8875" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>) : (etat_2) === 'courant' ? (<div className="bg-[var(--role\/primary,#6d28d9)] relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:556" data-name="Frame" />) : (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:563" data-name="Frame" />)}
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="95:564" data-name="Frame">
                <p className="font-sans font-medium relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:565">
                  Payé
                </p>
                <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="95:566">
                  Versement direct au fournisseur
                </p>
              </div>
              {(etat_2) === 'fait' ? (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:554">
                Fait
              </p>) : (etat_2) === 'courant' ? (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[10px] shrink-0" data-node-id="95:560" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="95:561">
                  <p className="lh-auto">Maintenant</p>
                </div>
              </div>) : (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:567">
                À venir
              </p>)}
            </div>
            <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0 w-full" data-node-id="95:568" data-name="Approuvé">
              {(etat_3) === 'fait' ? (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:548" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8875" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>) : (etat_3) === 'courant' ? (<div className="bg-[var(--role\/primary,#6d28d9)] relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:556" data-name="Frame" />) : (<div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid relative rounded-[11px] shrink-0 size-[22px]" data-node-id="95:563" data-name="Frame" />)}
              <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start lh-auto min-w-px not-italic overflow-clip relative" data-node-id="95:570" data-name="Frame">
                <p className="font-sans font-medium relative shrink-0 text-[14px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:571">
                  Livré
                </p>
                <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="95:572">
                  Réception constatée
                </p>
              </div>
              {(etat_3) === 'fait' ? (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:554">
                Fait
              </p>) : (etat_3) === 'courant' ? (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[10px] shrink-0" data-node-id="95:560" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap" data-node-id="95:561">
                  <p className="lh-auto">Maintenant</p>
                </div>
              </div>) : (<p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:567">
                À venir
              </p>)}
            </div>
          </div>)}
        </div>
      </div>
      <div className="content-stretch flex h-[68px] w-full max-w-full items-end justify-center pb-[4px] px-[20px] relative shrink-0" data-node-id="95:575" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:575;239:11387" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:575;86:32" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:575;210:8763" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I95:575;86:36" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:575;210:8765" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:575;86:39">
              <p className="lh-auto">Dossier</p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:575;86:40" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:575;86:41" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:575;210:8767" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:575;86:44" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:575;210:8769" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:575;86:48" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:575;210:8771" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] w-full items-center justify-center relative shrink-0" />
      {contact && compte && livraison && (
        <ContactDansApp
          cible={{
            fil: livraison.dossierId,
            dossierId: livraison.apercu ? undefined : livraison.dossierId,
            moiId: compte.id,
            autreId: livraison.partenaire.id,
            autreNom: livraison.partenaire.nom,
            mode: contact,
          }}
          onFermer={() => setContact(null)}
        />
      )}
    </div>
  );
}
