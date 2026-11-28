// B-31 · Constater la livraison · iOS — généré depuis Figma (nœud 95:1086), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcCheck from '../../assets/figma/pwa-v2-ic-check-0337d240.svg';
import imgPwaV2IcCamera from '../../assets/figma/pwa-v2-ic-camera-84d73dd5.svg';
import imgV2IconShieldCheck from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import imgIcHouse from '../../assets/figma/ic-house-eb76b2d4.svg';
import imgIcFolder from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-f4321856.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { useState } from 'react';
import { dossierBeneficiaire, suiviLivraisonBeneficiaire } from '../../services/vues';
import { StepperLivraison } from '../../components/ui/StepperLivraison';
import { FeuilleStatut } from '../../components/ui/FeuilleStatut';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B31ConstaterLaLivraisonIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierBeneficiaire(etat, compte.id, courantService.dossier()) : undefined;
  const livraison = compte ? suiviLivraisonBeneficiaire(etat, compte) : undefined;
  const [erreur, setErreur] = useState('');
  const verifier = () => {
    if (!d) return 'Aucun dossier en cours : faites d’abord une demande.';
    if (d.etape === 'cloture') return 'Dossier clôturé : lecture seule.';
    if (d.litige && !d.litige.traiteLe) return 'Dossier gelé par un litige en cours.';
    if (d.etape !== 'paye') return 'La livraison se constate après le versement d’une tranche au fournisseur.';
    return '';
  };
  useActions({
    '200:4788': () => {
      const e = verifier();
      if (e) return setErreur(e);
      courantService.ouvrirDossier(d!.id);
      courantService.maj({ preuve: 'livraison' });
      navigate('/beneficiaire/b-36');
    },
    '200:4790': () => {
      if (!d) return setErreur('Aucun dossier en cours : faites d’abord une demande.');
      if (d.etape === 'cloture') return navigate('/beneficiaire/b-39');
      courantService.ouvrirDossier(d.id);
      navigate('/beneficiaire/b-38');
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:1086" data-name="B-31 · Constater la livraison · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:1087" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:1087;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:1087;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:1087;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:4758" data-name="Parcours · Constater la livraison">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9683" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:4759" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:4760" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:4760;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:4760;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:4766">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4768">
            Constater la livraison
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4769" data-erreur={(erreur) ? "1" : undefined}>
            {erreur || 'Confirmez la réception : photo, position et heure.'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:9684" data-name="Zone centrale · Contenu">
          {livraison?.phase === 'a_constater' && (
            <FeuilleStatut
              variant="succes"
              titre="Colis arrivé"
              texte="Photographiez la réception pour confirmer la livraison et débloquer la suite."
              action="Prendre une photo"
              onAction={() => {
                const e = verifier();
                if (e) return setErreur(e);
                if (!d) return;
                courantService.ouvrirDossier(d.id);
                courantService.maj({ preuve: 'livraison' });
                navigate('/beneficiaire/b-36');
              }}
            />
          )}
          {livraison?.phase === 'livree' && (
            <FeuilleStatut
              variant="succes"
              titre="Livraison confirmée"
              texte="La preuve est enregistrée. Vous pouvez consulter le reçu."
              action="Voir le reçu"
              onAction={() => navigate('/beneficiaire/b-42')}
            />
          )}
          {erreur && (
            <FeuilleStatut variant="alerte" titre="Action impossible" texte={erreur} />
          )}
          {livraison && <StepperLivraison suivi={livraison} />}
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] min-h-[88px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4770" data-name="Demandé → Validé → Payé → Livré">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4771" data-name="PWA v2 / ic / check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4773" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4774">
                Preuve de livraison
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4775">
                La photo prise ici est horodatée et rattachée à la position du dossier.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] min-h-[88px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4776" data-name="Photographier la réception">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4777" data-name="PWA v2 / ic / camera">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcCamera} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4779" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4780">
                Photographier la réception
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4781">
                Prise dans l’application, horodatée et rattachée à la livraison.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] min-h-[88px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4782" data-name="Un désaccord ?">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4783" data-name="V2 / icon/shield-check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconShieldCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4785" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4786">
                Un désaccord ?
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4787">
                Un litige gèle les nouveaux versements jusqu’à la décision de l’administrateur.
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9685" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:4788" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:4788;86:117">
              <p className="lh-auto">Prendre une photo</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:4790" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:4790;86:119">
              <p className="lh-auto">Ouvrir un litige</p>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] w-full max-w-full items-end justify-center pb-[4px] px-[20px] relative shrink-0" data-node-id="95:1157" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] w-full max-w-full items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0" data-node-id="I95:1157;239:11389" data-name="Pilule nav">
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1157;86:74" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1157;210:8783" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1157;86:78" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1157;210:8785" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:1157;86:82" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:1157;86:83" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:1157;210:8787" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I95:1157;86:86" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1157;210:8789" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:1157;86:89">
              <p className="lh-auto">Suivi</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:1157;86:90" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:1157;210:8791" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] w-full items-center justify-center relative shrink-0" />
    </div>
  );
}
