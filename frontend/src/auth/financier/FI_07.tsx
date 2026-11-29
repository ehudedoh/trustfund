// FI-07 · Création du compte · iOS — généré depuis Figma (nœud 143:2174), fichier aknR4aqtzydmr2nDoQcutR.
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

export default function Fi07CreationDuCompteIOs() {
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
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="143:2174" data-name="FI-07 · Création du compte · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="143:2175" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I143:2175;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I143:2175;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I143:2175;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[8px] px-[20px] relative w-full" data-node-id="143:2176" data-name="Contenu">
        <div className="content-stretch flex flex-col gap-[16px] items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10377" data-name="Zone haute · Repères">
          <div className="content-stretch flex items-center justify-between overflow-clip relative shrink-0 w-full" data-node-id="143:2177" data-name="En-tête">
            <div className="content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="143:2178" data-name="Frame">
              <div className="relative shrink-0 size-[22px]" data-node-id="210:9041" data-name="ic/caret-left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip px-[16px] py-[12px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="143:2183" data-name="Frise">
            <div className="[word-break:break-word] content-stretch flex items-start justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="143:2184" data-name="Frame">
              <p className="font-sans font-medium relative shrink-0 text-[13px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2185">
                Compte
              </p>
              <p className="font-sans font-normal relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)]" data-node-id="143:2186">
                3 sur 3
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center justify-center overflow-clip relative shrink-0 w-full" data-node-id="143:2187" data-name="Frame">
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="143:2188" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:9043" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[18px]" data-node-id="143:2191" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="143:2192" data-name="Frame">
                <div className="relative shrink-0 size-[10px]" data-node-id="210:9045" data-name="ic/check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCheck} />
                </div>
              </div>
              <div className="bg-[var(--role\/primary,#6d28d9)] h-[2px] relative rounded-[1px] shrink-0 w-[18px]" data-node-id="143:2195" data-name="Rectangle" />
              <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[11px] shrink-0 size-[22px]" data-node-id="143:2196" data-name="Frame">
                <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--color\/on-brand,white)] text-center whitespace-nowrap" data-node-id="143:2197">
                  <p className="lh-auto">3</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start justify-center min-h-px relative w-full" data-node-id="216:10378" data-name="Zone centrale · Contenu">
          <p className="[word-break:break-word] font-logo font-bold leading-[34px] relative shrink-0 text-[28px] text-[color:var(--color\/text,#111827)] w-full" data-node-id="143:2198">
            Créez votre compte
          </p>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="143:2199" data-name="Champ · Nom complet">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="143:2200" data-erreur={(err.nomComplet) ? "1" : undefined}>
              {err.nomComplet ? 'Nom complet · ' + err.nomComplet : 'Nom complet'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="143:2201" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2202" valeur={v.nomComplet} onValeur={maj('nomComplet')} autoComplete="name" type="text" aria-label="Nom complet" placeholder="Yawa Agbeko" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="143:2203" data-name="Champ · Structure">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="143:2204" data-erreur={(err.structure) ? "1" : undefined}>
              {err.structure ? 'Organisme · ' + err.structure : 'Organisme'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="143:2205" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2206" valeur={v.structure} onValeur={maj('structure')} autoComplete="organization" type="text" aria-label="Organisme" placeholder="Fonds Maraîcher du Togo" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="143:2207" data-name="Champ · Ville">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="143:2208" data-erreur={(err.ville) ? "1" : undefined}>
              {err.ville ? 'Ville · ' + err.ville : 'Ville'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="143:2209" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2210" valeur={v.ville} onValeur={maj('ville')} autoComplete="address-level2" type="text" aria-label="Ville" placeholder="Lomé" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-node-id="143:2211" data-name="Champ · Téléphone">
            <p className="[word-break:break-word] font-sans font-medium lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/text-muted,#4b5563)] whitespace-nowrap" data-node-id="143:2212" data-erreur={(err.telephone) ? "1" : undefined}>
              {err.telephone ? 'Téléphone · ' + err.telephone : 'Téléphone'}
            </p>
            <div className="bg-[var(--surface\/input,#f2f2f2)] content-stretch flex h-[52px] items-center overflow-clip p-[20px] relative rounded-[16px] shrink-0 w-full" data-node-id="143:2213" data-name="Frame">
              <Saisie className="[word-break:break-word] flex-[1_0_0] font-sans font-medium lh-auto min-w-px not-italic relative text-[15px] text-[color:var(--color\/text,#111827)]" data-node-id="143:2214" valeur={v.telephone} onValeur={maj('telephone')} autoComplete="tel" type="tel" inputMode="tel" aria-label="Téléphone" placeholder="+228 90 11 22 33" />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="216:10379" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-node-id="143:2216" data-name="Btn · Recevoir le code">
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I143:2216;86:117">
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
