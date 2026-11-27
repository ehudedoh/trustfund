// FI-31 · Analytique · iOS — généré depuis Figma (nœud 246:10627), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-4b718927.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { useState } from 'react';
import { analytiqueFinancier, type Periode } from '../../services/vues';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex h-[28px] items-center justify-center relative w-[393px]"} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function PwaV2BarreDetatIOs({ className }: { className?: string }) {
  return (
    <div className={className || "h-[62px] relative w-[393px]"} data-node-id="86:3" data-name="PWA v2 / Barre d’état iOS">
      <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[#111827] text-[17px] top-[22px] whitespace-nowrap" data-node-id="86:4">
        9:41
      </p>
      <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="86:5" data-name="Dynamic Island" />
      <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[#111827] text-[12px] top-[26px] whitespace-pre" data-node-id="86:6">{`5G  ●●●●`}</p>
    </div>
  );
}

export default function Fi31AnalytiqueIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const [periode, setPeriode] = useState<Periode>('mois');
  const a = analytiqueFinancier(etat, compte?.id ?? '', periode);
  useActions({ '246:10634': () => navigate(-1) });
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-node-id="246:10627" data-name="FI-31 · Analytique · iOS">
      <PwaV2BarreDetatIOs className="h-[62px] relative shrink-0 w-[393px]" />
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="246:10632" data-name="Contenu">
        <div className="content-stretch flex gap-[12px] items-center overflow-clip relative shrink-0 w-full" data-node-id="246:10633" data-name="En-tête">
          <div className="bg-white content-stretch flex items-center justify-center overflow-clip relative rounded-[18px] shrink-0 size-[36px]" data-node-id="246:10634" data-name="Retour">
            <div className="relative shrink-0 size-[20px]" data-node-id="246:10635" data-name="ic/caret-left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcCaretLeft} />
            </div>
          </div>
          <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#111827] text-[16px] whitespace-nowrap" data-node-id="246:10637">
            Analytique
          </p>
        </div>
        <div className="bg-white content-stretch flex items-start justify-between overflow-clip p-[20px] relative rounded-[999px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="246:10638" data-name="Période">
          <div role="button" aria-pressed={periode === 'mois'} onClick={() => setPeriode('mois')} style={{ cursor: 'pointer' }} className={periode === 'mois' ? String.raw`bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-[1_0_0] items-center justify-center min-w-px overflow-clip px-[22px] py-[8px] relative rounded-[999px]` : String.raw`content-stretch flex flex-[1_0_0] items-start justify-center min-w-px overflow-clip px-[22px] py-[8px] relative rounded-[999px]`} data-node-id="246:10639" data-name="Segment · Mois">{periode === 'mois' ? (<div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-center text-white whitespace-nowrap"><p className="lh-auto">Mois</p></div>) : (<p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#6b7280] text-[13px] whitespace-nowrap">Mois</p>)}</div>
          <div role="button" aria-pressed={periode === 'trimestre'} onClick={() => setPeriode('trimestre')} style={{ cursor: 'pointer' }} className={periode === 'trimestre' ? String.raw`bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-[1_0_0] items-center justify-center min-w-px overflow-clip px-[22px] py-[8px] relative rounded-[999px]` : String.raw`content-stretch flex flex-[1_0_0] items-start justify-center min-w-px overflow-clip px-[22px] py-[8px] relative rounded-[999px]`} data-node-id="246:10641" data-name="Segment · Trimestre">{periode === 'trimestre' ? (<div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-center text-white whitespace-nowrap"><p className="lh-auto">Trimestre</p></div>) : (<p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#6b7280] text-[13px] whitespace-nowrap">Trimestre</p>)}</div>
          <div role="button" aria-pressed={periode === 'annee'} onClick={() => setPeriode('annee')} style={{ cursor: 'pointer' }} className={periode === 'annee' ? String.raw`bg-[var(--role\/primary,#6d28d9)] content-stretch flex flex-[1_0_0] items-center justify-center min-w-px overflow-clip px-[22px] py-[8px] relative rounded-[999px]` : String.raw`content-stretch flex flex-[1_0_0] items-start justify-center min-w-px overflow-clip px-[22px] py-[8px] relative rounded-[999px]`} data-node-id="246:10643" data-name="Segment · Année">{periode === 'annee' ? (<div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-center text-white whitespace-nowrap"><p className="lh-auto">Année</p></div>) : (<p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#6b7280] text-[13px] whitespace-nowrap">Année</p>)}</div>
        </div>
        <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shrink-0 w-full" data-node-id="246:10645" data-name="Carte gains">
          <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] tracking-[1px] whitespace-nowrap" data-node-id="246:10646">
            {a.titre}
          </p>
          <div className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0" data-node-id="246:10647" data-name="Frame">
            <p className="[word-break:break-word] font-sans font-extrabold lh-auto not-italic relative shrink-0 text-[32px] text-[color:var(--role\/primary-dark,#4c1d95)] tracking-[-0.64px] whitespace-nowrap" data-node-id="246:10648">
              {a.montant}
            </p>
            {(a.variation) && (<div className="bg-[var(--color\/badge-positive-bg,#ede7f6)] content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0" data-node-id="246:10649" data-name="Badge · +12 %">
              <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] text-[color:var(--color\/badge-positive-text,#5b21b6)] whitespace-nowrap" data-node-id="I246:10649;241:9971" data-erreur={(a.variation.startsWith('-')) ? "1" : undefined}>
                {a.variation}
              </p>
            </div>)}
          </div>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#4b5563] text-[12px] whitespace-nowrap" data-node-id="246:10651">
            {a.detail}
          </p>
        </div>
        <div className="bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="246:10652" data-name="Carte · Évolution du portefeuille">
          <div className="[word-break:break-word] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="246:10653" data-name="Frame">
            <p className="font-sans font-semibold relative shrink-0 text-[#6b7280] text-[11px] tracking-[1px]" data-node-id="246:10654">
              ÉVOLUTION DU PORTEFEUILLE
            </p>
            <p className="font-sans font-bold relative shrink-0 text-[#111827] text-[13px]" data-node-id="246:10655">
              {a.portefeuille}
            </p>
          </div>
          <div className="h-[110px] relative shrink-0 w-[300px]" data-node-id="246:10656" data-name="Courbe · portefeuille (juin → nov.)">
            <svg className="absolute block inset-0 max-w-none size-full" viewBox="0 0 300 110" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100H300M0 66H300M0 33H300" stroke="#ECECF1" /><polyline points={a.courbe.map((p) => p.join(',')).join(' ')} stroke="#6D28D9" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={a.courbe[5][0]} cy={a.courbe[5][1]} r={9} fill="#6D28D9" /></svg>
          </div>
        </div>
        <div className="bg-white content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="246:10661" data-name="Carte · Décaissements par mois">
          <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] tracking-[1px] whitespace-nowrap" data-node-id="246:10662">
            DÉCAISSEMENTS PAR MOIS (M FCFA)
          </p>
          <div className="content-stretch flex h-[128px] items-end justify-between overflow-clip relative shrink-0 w-full" data-node-id="246:10663" data-name="Barres · décaissements par mois">{a.barres.map((b, i) => (i === 5 ? (<div key={i} className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10679" data-name="Barre · Nov.">
              <div className="bg-[var(--role\/primary,#6d28d9)] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10680" data-name="Valeur 1.85 M" style={{ height: b.hauteur }} />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10681">
                {b.libelle}
              </p>
            </div>) : (<div key={i} className="content-stretch flex flex-col gap-[8px] items-center overflow-clip relative shrink-0" data-node-id="246:10664" data-name="Barre · Juin">
              <div className="bg-[var(--role\/soft,#ede7fb)] relative rounded-[8px] shrink-0 w-[26px]" data-node-id="246:10665" data-name="Valeur 0.9 M" style={{ height: b.hauteur }} />
              <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10666">
                {b.libelle}
              </p>
            </div>)))}</div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
