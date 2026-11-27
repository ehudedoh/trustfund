// B-24 · Détail du dossier · iOS — généré depuis Figma (nœud 95:598), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcBell from '../../assets/figma/ic-bell-63f39822.svg';
import imgIcHouse from '../../assets/figma/ic-house-eb76b2d4.svg';
import imgIcFolder from '../../assets/figma/ic-folder-fd3d5c41.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { useEffect } from 'react';
import { formatFcfa, raccourcirHash } from '../../services/format';
import { ETAPES, dossierBeneficiaire, financierDe, nomFournisseur } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B24DetailDuDossierIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierBeneficiaire(etat, compte.id, courantService.dossier()) : undefined;
  const t1 = d?.tranches.find((t) => t.index === 1);
  const t2 = d?.tranches.find((t) => t.index === 2);
  const payees = (d?.tranches ?? []).filter((t) => t.etape === 'paye');
  const dernier = payees[payees.length - 1];
  const ligneTranche = (t?: { montant: number; etape: string }) => (t ? `${formatFcfa(t.montant)}  ·  ${t.etape === 'paye' ? 'payée' : 'en attente'}` : 'non fixée');
  useEffect(() => {
    if (compte && !d) navigate('/beneficiaire/b-23', { replace: true });
  }, [compte, d, navigate]);
  const recu = (index?: number) => {
    if (!d || index === undefined) return;
    courantService.ouvrirDossier(d.id);
    courantService.maj({ tranche: index });
    navigate('/beneficiaire/b-42');
  };
  useActions({
    '95:638': () => (t1?.etape === 'paye' ? recu(1) : undefined),
    '95:641': () => (t2?.etape === 'paye' ? recu(2) : undefined),
    '95:635': () => navigate('/beneficiaire/b-27'),
    'name:Btn · Voir sur Solana': () => recu(dernier?.index),
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:598" data-name="B-24 · Détail du dossier · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:599" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:599;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:599;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:599;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="95:603" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9662" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:604" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="95:605" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8877" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
            <div className="overflow-clip relative shrink-0 size-[36px]" data-node-id="95:613" data-name="Frame">
              <div className="absolute bg-[var(--color\/surface,white)] content-stretch flex items-center justify-center left-0 overflow-clip rounded-[18px] size-[36px] top-0" data-node-id="95:614" data-name="Frame">
                <div className="overflow-clip relative shrink-0 size-[20px]" data-node-id="200:9810" data-name="ic/bell">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcBell} />
                </div>
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[32px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="95:618">
            Détail du dossier
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:9663" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[28px] shrink-0 w-full" data-node-id="95:619" data-name="Carte montant">
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[11px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[1px] uppercase whitespace-nowrap" data-node-id="95:620">
              Coffre Solana
            </p>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:621" data-name="Frame">
              <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[36px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[-0.72px] whitespace-nowrap" data-node-id="95:622">
                {formatFcfa(d?.montantValide ?? d?.montantDemande ?? 0)}
              </p>
            </div>
            <p className="[word-break:break-word] font-sans font-normal lh-auto min-w-full not-italic relative shrink-0 text-[#4b5563] text-[12px] w-[min-content]" data-node-id="95:624">
              {d ? [d.id, d.refus ? 'Refusé' : ETAPES[d.etape], payees.length ? `tranche ${payees[payees.length - 1].index}` : '', d.litige && !d.litige.traiteLe ? 'gelé' : ''].filter(Boolean).join(' · ') : ''}
            </p>
          </div>
          <div className="[word-break:break-word] bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start lh-auto not-italic overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 text-[13px] w-full" data-node-id="95:625" data-name="Frame">
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:626" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:627">
                Bénéficiaire
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:628">
                {compte ? `${compte.prenom} ${compte.nom}`.trim() : ''}
              </p>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:629" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:630">
                Structure
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:631">
                {compte?.structure ?? ''}
              </p>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:632" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:633">
                Financier
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:634">
                {financierDe(etat, d) || '—'}
              </p>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:635" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:636">
                Fournisseur
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:637">
                {nomFournisseur(etat, d) || '—'}
              </p>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:638" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:639">
                Tranche 1
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)] whitespace-pre" data-node-id="95:640">{ligneTranche(t1)}</p>
            </div>
            {(t2 || !d?.tranches.length) && (<div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:641" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:642">
                Tranche 2
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)] whitespace-pre" data-node-id="95:643">{ligneTranche(t2)}</p>
            </div>)}
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full" data-node-id="95:644" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="95:645">
                Score de confiance
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)] whitespace-pre" data-node-id="95:646">{d && d.tranches.length ? d.tranches.map((t) => (t.score === undefined ? '—' : `${t.score} %`)).join('  ·  ') : '—'}</p>
            </div>
            <div className="content-stretch flex items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="95:647" data-name="Frame">
              <p className="font-sans font-normal relative shrink-0 text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="95:648">
                Transaction
              </p>
              <p className="font-sans font-medium relative shrink-0 text-[color:var(--color\/text,#111827)]" data-node-id="95:649">
                {dernier?.referenceSolana ? raccourcirHash(dernier.referenceSolana) : '—'}
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9664" data-name="Zone basse · Actions">
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="95:650" data-name="Btn · Voir sur Solana">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text,#111827)] text-center whitespace-nowrap" data-node-id="I95:650;86:119">
              <p className="lh-auto">Voir sur Solana</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:652" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:652;239:11387" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:652;86:32" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:652;210:8763" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I95:652;86:36" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:652;210:8765" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:652;86:39">
              <p className="lh-auto">Dossier</p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:652;86:40" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:652;86:41" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:652;210:8767" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:652;86:44" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:652;210:8769" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:652;86:48" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:652;210:8771" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
