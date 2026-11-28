// FI-27 · Confirmer le paiement · iOS — généré depuis Figma (nœud 200:8786), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcCheck from '../../assets/figma/pwa-v2-ic-check-0337d240.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-16aa087f.svg';
import imgV2IconShieldCheck from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { soldeDe } from '../../services/caisse';
import { dossiersService } from '../../services/dossiers';
import { formatFcfa } from '../../services/format';
import { useState } from 'react';
import { formatDateFr } from '../../services/format';
import { trancheAVerser } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function Fi27ConfirmerLePaiementIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = etat.dossiers.find((x) => x.id === courantService.dossier());
  const t = trancheAVerser(d);
  const conversion = t?.conversion;
  const dispo = compte ? soldeDe(etat.mouvements, compte.id) : 0;
  const alerteSolde = t && dispo < t.montant
    ? `Solde ${formatFcfa(dispo)}. Rechargez le compte avant de verser ${formatFcfa(t.montant)} au fournisseur.`
    : '';
  const pret = Boolean(t && conversion && t.score !== undefined && t.score >= 80 && !(d?.litige && !d.litige.traiteLe) && d?.fournisseurId && !alerteSolde);
  const bloque = !pret;
  const [erreur, setErreur] = useState('');
  useActions({
    '200:8880': () => {
      if (alerteSolde) return navigate('/financier/recharger');
      if (!d || !t || !compte) return;
      const r = dossiersService.autoriserVersement(d.id, t.index, compte.id);
      if (!r.ok) return setErreur(r.erreur);
      courantService.ouvrirTx(r.hash);
      navigate('/financier/fi-20');
    },
    '200:8882': () => navigate('/financier/fi-24'),
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="200:8786" data-name="FI-27 · Confirmer le paiement · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="200:8787" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I200:8787;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I200:8787;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I200:8787;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:8850" data-name="Parcours · Confirmer le paiement">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10422" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:8851" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:8852" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:8852;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:8852;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:8858">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8860">
            Confirmer le paiement
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8861">
            État disponible après définition et affichage du taux.
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:10423" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8862" data-name="Conditions à réunir">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8863" data-name="PWA v2 / ic / check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8865" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8866">
                Conditions à réunir
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8867">
                Dossier validé, preuve disponible, score ≥ 80 %, aucun litige et réception fournisseur définie.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8868" data-name="Informations avant signature">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8869" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8871" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8872">
                Informations avant signature
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8873">
                Montant FCFA, équivalent USDC, source du taux, valeur et instant de fixation.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:8874" data-name="Statut actuel : non configuré">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:8875" data-name="V2 / icon/shield-check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconShieldCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:8877" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:8878">
                {pret ? 'Statut actuel : prêt à signer' : alerteSolde ? 'Statut actuel : solde insuffisant' : 'Statut actuel : non configuré'}
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:8879" data-erreur={(erreur || alerteSolde) ? "1" : undefined}>
                {erreur || alerteSolde || (pret && t && conversion ? `${formatFcfa(t.montant)} = ${(t.montant / conversion.taux).toFixed(2)} USDC · source ${conversion.source} · taux ${conversion.taux} · ${formatDateFr(conversion.date)}` : 'Ces informations ne sont pas définies par le PDF. Aucun montant USDC ne doit être inventé.')}
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10424" data-name="Zone basse · Actions">
          {bloque ? (<div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8880" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/text-muted,#4b5563)] text-center whitespace-nowrap" data-node-id="I200:8880;86:123">
              <p className="lh-auto">{alerteSolde ? 'Recharger le compte' : 'Confirmer sur Solana'}</p>
            </div>
          </div>) : (<div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8880" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:8652;86:117">
              <p className="lh-auto">{'Confirmer sur Solana'}</p>
            </div>
          </div>)}
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:8882" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:8882;86:119">
              <p className="lh-auto">Retour au dossier</p>
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
