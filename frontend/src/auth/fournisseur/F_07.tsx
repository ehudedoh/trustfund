// F-07 · Création du compte · iOS — généré depuis Figma (nœud 129:3439), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-a0b62310.svg';
import imgIcCheck from '../../assets/figma/ic-check-6d48433a.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useRoleAuth } from '../commun/logique';
import { cheminAuth, fluxService } from '../../services/flux';
import { useState } from 'react';
import { BoutonGoogle } from '../../components/ui/BoutonGoogle';
import { Saisie } from '../../components/ui/Saisie';
import { comptesService } from '../../services/comptes';
import { suiteConnexionGoogle } from '../commun/googleSuite';
import { smsService } from '../../services/sms';
import { afficherTel, normaliserTel } from '../../services/format';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

export default function F07CreationDuCompteIOs() {
  const navigate = useNavigate();
  const role = useRoleAuth();
  const brouillon = comptesService.inscription();
  const [v, setV] = useState({
    nomComplet: [brouillon?.prenom, brouillon?.nom].filter(Boolean).join(' '),
    structure: brouillon?.structure ?? '',
    ville: brouillon?.ville ?? '',
    telephone: brouillon?.telephone ? afficherTel(brouillon.telephone) : '+228 ',
  });
  const [err, setErr] = useState<Record<string, string>>({});
  const [lie, setLie] = useState(brouillon?.email ?? '');
  const maj = (cle: keyof typeof v) => (x: string) => setV((p) => ({ ...p, [cle]: x }));
  useActions({
    'name:Btn · Recevoir le code': () => {
      const e: Record<string, string> = {};
      if (v.nomComplet.trim().split(/\s+/).length < 2) e.nomComplet = 'prénom et nom';
      if (!v.structure.trim()) e.structure = 'obligatoire';
      if (!v.ville.trim()) e.ville = 'obligatoire';
      const tel = normaliserTel(v.telephone);
      if (!tel) e.telephone = '+228 et 8 chiffres';
      else if (comptesService.parTelephone(tel)) e.telephone = 'numéro déjà utilisé';
      setErr(e);
      if (Object.keys(e).length || !tel) return;
      comptesService.majInscription({ role, nomComplet: v.nomComplet.trim(), structure: v.structure.trim(), ville: v.ville.trim(), telephone: tel });
      fluxService.definir('inscription');
      smsService.envoyer(afficherTel(tel));
      navigate(cheminAuth(role, 8));
    },
  });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="129:3439" data-name="F-07 · Création du compte · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="129:3440" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I129:3440;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I129:3440;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I129:3440;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="129:3441" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[16px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10033" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="129:3442" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="129:3443" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:8905" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="129:3448" data-name="Frise">
            <div className="[word-break:break-word] content-stretch flex items-start justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="129:3449" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[13px] text-[color:var(--color\/text,#111827)]" data-node-id="129:3450">
                Compte
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="129:3451">
                3 sur 3
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center justify-center overflow-clip relative shrink-0 w-full" data-node-id="129:3452" data-name="Frame">
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="129:3453" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8907" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[18px]" data-node-id="129:3456" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="129:3457" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:8909" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[18px]" data-node-id="129:3460" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="129:3461" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/on-brand,white)] text-center whitespace-nowrap" data-node-id="129:3462">
                  <p className="lh-auto">3</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start justify-center min-h-px relative w-full" data-node-id="216:10034" data-name="Zone centrale · Contenu">
          <p className="[word-break:break-word] font-logo font-bold leading-[34px] relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="129:3463">
            Créez votre compte
          </p>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="129:3464" data-name="Champ · Nom complet">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="129:3465" data-erreur={(err.nomComplet) ? "1" : undefined}>
              {err.nomComplet ? 'Nom complet · ' + err.nomComplet : 'Nom complet'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="129:3466" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="129:3467" valeur={v.nomComplet} onValeur={maj('nomComplet')} autoComplete="name" type="text" aria-label="Nom complet" placeholder="Kodjovi Mensah" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="129:3468" data-name="Champ · Structure">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="129:3469" data-erreur={(err.structure) ? "1" : undefined}>
              {err.structure ? 'Commerce · ' + err.structure : 'Commerce'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="129:3470" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="129:3471" valeur={v.structure} onValeur={maj('structure')} autoComplete="organization" type="text" aria-label="Commerce" placeholder="Ets Kodjovi Agro" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="129:3472" data-name="Champ · Ville">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="129:3473" data-erreur={(err.ville) ? "1" : undefined}>
              {err.ville ? 'Ville · ' + err.ville : 'Ville'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="129:3474" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="129:3475" valeur={v.ville} onValeur={maj('ville')} autoComplete="address-level2" type="text" aria-label="Ville" placeholder="Lomé" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="129:3476" data-name="Champ · Téléphone">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="129:3477" data-erreur={(err.telephone) ? "1" : undefined}>
              {err.telephone ? 'Téléphone · ' + err.telephone : 'Téléphone'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="129:3478" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="129:3479" valeur={v.telephone} onValeur={maj('telephone')} autoComplete="tel" type="tel" inputMode="tel" aria-label="Téléphone" placeholder="+228 91 45 72 08" />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10035" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="129:3481" data-name="Btn · Recevoir le code">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I129:3481;86:117">
              <p className="lh-auto">Recevoir le code</p>
            </div>
          </div>
          <BoutonGoogle
            className="mt-[8px]"
            lie={lie}
            onSucces={(p) => {
              void suiteConnexionGoogle(navigate, p, 'inscription', role).then((suite) => {
                if (suite === 'formulaire') {
                  if (p.nomComplet) setV((prev) => ({ ...prev, nomComplet: p.nomComplet }));
                  setLie(p.email);
                }
              });
            }}
          />
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
