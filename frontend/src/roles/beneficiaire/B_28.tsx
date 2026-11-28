// B-28 · Fournisseur sans compte · iOS — généré depuis Figma (nœud 95:900), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgPwaV2IcUser from '../../assets/figma/pwa-v2-ic-user-b19d0420.svg';
import imgV2IconShieldCheck from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';
import imgPwaV2IcWallet from '../../assets/figma/pwa-v2-ic-wallet-16aa087f.svg';
import imgIcHouse from '../../assets/figma/ic-house-644ca74e.svg';
import imgIcFolder from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { useState } from 'react';
import { ContactDansApp } from '../../components/ui/ContactDansApp';
import { Saisie } from '../../components/ui/Saisie';
import { filAvant } from '../../services/contact';
import { demandeService } from '../../services/demande';
import { afficherTel, normaliserTel } from '../../services/format';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function B28FournisseurSansCompteIOs() {
  const navigate = useNavigate();
  const { compte } = useSessionApp();
  const [tel, setTel] = useState(() => demandeService.lire(compte?.id ?? '').fournisseurExterneTel ?? '');
  const [erreur, setErreur] = useState('');
  const [contact, setContact] = useState<'appel' | 'sms' | null>(null);
  const contacter = (moyen: 'tel' | 'sms') => {
    const n = normaliserTel(tel);
    if (!n || !compte) return setErreur('Saisissez le numéro du fournisseur : +228 et 8 chiffres.');
    setErreur('');
    demandeService.ecrire(compte.id, { fournisseurExterneTel: n, fournisseurId: undefined });
    setContact(moyen === 'tel' ? 'appel' : 'sms');
  };
  useActions({ '200:4686': () => contacter('tel'), '200:4688': () => contacter('sms') });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="95:900" data-name="B-28 · Fournisseur sans compte · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="95:901" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I95:901;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I95:901;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I95:901;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-node-id="200:4656" data-name="Parcours · Fournisseur sans compte">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9674" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-node-id="200:4657" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]" data-node-id="200:4658" data-name="PWA v2 / Logo header">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]" data-node-id="I200:4658;164:9287" data-name="Logo / Icône">
                <div className="absolute inset-[21%]" data-node-id="I200:4658;164:9287;46:130" data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]" data-node-id="200:4664">
              TrustFund
            </p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4666">
            Fournisseur sans compte
          </p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4667" data-erreur={(erreur) ? "1" : undefined}>
            {erreur || 'Un numéro suffit. Appels et messages restent dans TrustFund.'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-h-px relative w-full" data-node-id="216:9675" data-name="Zone centrale · Contenu">
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4668" data-name="Téléphone du fournisseur">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4669" data-name="PWA v2 / ic / user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcUser} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4671" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4672" data-erreur={(erreur) ? "1" : undefined}>
                {erreur ? 'Téléphone du fournisseur · +228 et 8 chiffres' : 'Téléphone du fournisseur'}
              </p>
              <Saisie className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4673" valeur={tel} onValeur={setTel} inputMode="tel" autoComplete="off" aria-label="Téléphone du fournisseur" placeholder="+228 · numéro à renseigner" />
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4674" data-name="Sans historique vérifié">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4675" data-name="V2 / icon/shield-check">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgV2IconShieldCheck} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4677" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4678">
                Sans historique vérifié
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4679">
                Ce fournisseur n’apparaît pas dans l’annuaire. Le financier sera informé.
              </p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="200:4680" data-name="Paiement direct">
            <div className="overflow-clip relative shrink-0 size-[22px]" data-node-id="200:4681" data-name="PWA v2 / ic / wallet">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPwaV2IcWallet} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative" data-node-id="200:4683" data-name="Détail">
              <p className="font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="200:4684">
                Paiement direct
              </p>
              <p className="font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-node-id="200:4685">
                Les mêmes règles de preuve et de score s’appliquent.
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:9676" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:4686" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I200:4686;86:117">
              <p className="lh-auto">Appeler dans l’application</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="200:4688" data-name="PWA v2 / Bouton pill">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap" data-node-id="I200:4688;86:119">
              <p className="lh-auto">Écrire dans l’application</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const n = normaliserTel(tel);
              if (!n || !compte) return setErreur('Saisissez le numéro du fournisseur : +228 et 8 chiffres.');
              setErreur('');
              demandeService.ecrire(compte.id, { fournisseurExterneTel: n, fournisseurId: undefined });
              navigate('/beneficiaire/b-29');
            }}
            className="text-[13px] font-semibold text-[var(--role\/primary,#6d28d9)]"
          >
            Continuer vers le résumé →
          </button>
        </div>
      </div>
      <div className="content-stretch flex h-[68px] items-end justify-center pb-[4px] px-[20px] relative shrink-0 w-[393px]" data-node-id="95:930" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0 w-[361px]" data-node-id="I95:930;239:11386" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I95:930;86:11" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:930;210:8753" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I95:930;86:14">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:930;86:15" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:930;210:8755" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I95:930;86:19" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I95:930;86:20" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I95:930;210:8757" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:930;86:23" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:930;210:8759" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I95:930;86:27" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I95:930;210:8761" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
      {contact && compte && (() => {
        const n = normaliserTel(tel);
        if (!n) return null;
        return (
          <ContactDansApp
            cible={{
              fil: filAvant(compte.id, undefined, n),
              moiId: compte.id,
              autreNom: afficherTel(n),
              mode: contact,
              texteInitial: contact === 'sms' ? 'Bonjour, je vous contacte via TrustFund pour une commande.' : undefined,
            }}
            onFermer={() => setContact(null)}
          />
        );
      })()}
    </div>
  );
}
