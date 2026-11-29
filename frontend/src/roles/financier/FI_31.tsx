// FI-31 · Analytique · iOS — structure Figma (nœud 246:10627).
// Les graphiques (barres, variation, courbe) sont branchés sur les décaissements réels.
import imgIcCaretLeft from '../../assets/figma/ic-caret-left-4b718927.svg';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { useState } from 'react';
import { analytiqueFinancier, montantCourt, type Periode } from '../../services/vues';

type Barre = { libelle: string; valeur: number; court: string };
type Variation = { libelle: string; ecart: number; court: string };

/** Colonnes verticales : mois en gris, mois choisi en violet, pastille de valeur et ligne de moyenne. */
function BarresVerticales({ barres }: { barres: Barre[] }) {
  const [actif, setActif] = useState(Math.max(0, barres.length - 1));
  const iActif = Math.min(actif, Math.max(0, barres.length - 1));
  const max = Math.max(1, ...barres.map((b) => b.valeur));
  const total = barres.reduce((s, b) => s + b.valeur, 0);
  const moyenne = barres.length ? total / barres.length : 0;
  const choisi = barres[iActif];
  const H = total === 0 ? 28 : 96;
  const moyBas = moyenne > 0 ? Math.round((moyenne / max) * H) : 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-[8px]">
        <p className="font-sans text-[11px] font-semibold tracking-[1px] text-[#6B7280]">DÉCAISSEMENTS PAR MOIS</p>
        {total > 0 && choisi && <p className="tf-amount font-sans text-[13px] font-bold text-[#111827]">{choisi.court}</p>}
      </div>
      {total === 0 ? (
        <p className="mt-[6px] font-sans text-[12px] font-normal text-[#6B7280]">Aucun décaissement sur les 6 derniers mois.</p>
      ) : (
        <p className="mt-[4px] font-sans text-[11px] font-normal text-[#6B7280]">Moyenne {montantCourt(moyenne)}</p>
      )}
      <div className={`relative w-full ${total === 0 ? 'pt-[8px]' : 'pt-[30px]'}`}>
      <div className="relative" style={{ height: H }}>
        {moyBas > 8 && (
          <div className="pointer-events-none absolute inset-x-0 z-0 border-t border-dashed border-[#D4D0E0]" style={{ bottom: moyBas }} />
        )}
        <div className="absolute inset-0 z-[1] flex items-end justify-between gap-[4px]">
          {barres.map((b, i) => {
            const h = total === 0 ? 14 : Math.max(8, Math.round((b.valeur / max) * H));
            const on = i === iActif;
            return (
              <button
                key={`${b.libelle}-${i}`}
                type="button"
                aria-pressed={on}
                aria-label={`${b.libelle}, ${b.court}`}
                onClick={() => setActif(i)}
                className={`relative flex h-full min-w-0 flex-1 items-end justify-center ${on ? 'z-10' : ''}`}
              >
                {on && total > 0 && (
                  <span className="absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-[8px] bg-[#6D28D9] px-[7px] py-[3px] font-sans text-[10px] font-semibold leading-none text-white shadow-[0px_4px_10px_rgba(109,40,217,0.28)]" style={{ bottom: h + 8 }}>
                    {b.court}
                    <span className="absolute left-1/2 top-full -translate-x-1/2 border-x-[4px] border-t-[5px] border-x-transparent border-t-[#6D28D9]" />
                  </span>
                )}
                <span className={`w-[22px] max-w-full rounded-[8px] ${on ? 'bg-[#6D28D9]' : 'bg-[#E6E3EE]'}`} style={{ height: h }} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-[8px] flex justify-between gap-[4px]">
        {barres.map((b, i) => (
          <span key={`${b.libelle}-l-${i}`} className={`min-w-0 flex-1 text-center font-sans text-[11px] leading-none ${i === iActif ? 'font-semibold text-[#4C1D95]' : 'font-normal text-[#6B7280]'}`}>
            {b.libelle}
          </span>
        ))}
      </div>
      </div>
    </div>
  );
}

/** Barres de part et d’autre de zéro : hausse en violet, baisse en rose. */
function BarresSigne({ points }: { points: Variation[] }) {
  const [actif, setActif] = useState(Math.max(0, points.length - 1));
  const iActif = Math.min(actif, Math.max(0, points.length - 1));
  const choisi = points[iActif];
  const max = Math.max(1, ...points.map((p) => Math.abs(p.ecart)));
  const vide = points.every((p) => p.ecart === 0);
  const H = 42;
  const hausse = (choisi?.ecart ?? 0) > 0;
  const baisse = (choisi?.ecart ?? 0) < 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-[8px]">
        <p className="font-sans text-[11px] font-semibold tracking-[1px] text-[#6B7280]">VARIATION MENSUELLE</p>
        {choisi && !vide && (
          <p className={`tf-amount font-sans text-[13px] font-bold ${hausse ? 'text-[#6D28D9]' : baisse ? 'text-[#E11D48]' : 'text-[#6B7280]'}`}>{choisi.court}</p>
        )}
      </div>
      {vide && <p className="mt-[6px] font-sans text-[12px] font-normal text-[#6B7280]">Pas encore de variation d’un mois à l’autre.</p>}
      <div className={`relative mt-[12px] ${vide ? 'h-[36px]' : 'h-[92px]'}`}>
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#ECECF1]" />
        <div className="absolute inset-0 flex items-center justify-between gap-[4px]">
          {points.map((p, i) => {
            const h = vide ? 0 : p.ecart === 0 ? 3 : Math.max(6, Math.round((Math.abs(p.ecart) / max) * H));
            const on = i === iActif;
            const up = p.ecart >= 0;
            const teinte = up ? (on ? 'bg-[#6D28D9]' : 'bg-[#DDD6FE]') : on ? 'bg-[#F43F5E]' : 'bg-[#FECDD3]';
            return (
              <button
                key={`${p.libelle}-${i}`}
                type="button"
                aria-pressed={on}
                aria-label={`${p.libelle}, ${p.court}`}
                onClick={() => setActif(i)}
                className="relative h-full min-w-0 flex-1"
              >
                <span
                  className={`absolute left-1/2 w-[18px] -translate-x-1/2 rounded-[6px] ${teinte}`}
                  style={up ? { bottom: '50%', height: h, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 } : { top: '50%', height: h, borderTopLeftRadius: 2, borderTopRightRadius: 2 }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-[8px] flex justify-between gap-[4px]">
        {points.map((p, i) => (
          <span key={`${p.libelle}-l-${i}`} className={`min-w-0 flex-1 text-center font-sans text-[11px] leading-none ${i === iActif ? 'font-semibold text-[#4C1D95]' : 'font-normal text-[#6B7280]'}`}>
            {p.libelle}
          </span>
        ))}
      </div>
    </div>
  );
}

function CourbePortefeuille({ points }: { points: [number, number][] }) {
  if (points.length < 2) return null;
  const trace = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]} ${p[1]}`).join(' ');
  const dernier = points[points.length - 1];
  const premier = points[0];
  const aire = `${trace} L${dernier[0]} 104 L${premier[0]} 104 Z`;
  return (
    <div className="relative h-[120px] w-full">
      <svg className="absolute inset-0 size-full" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="fi31-aire" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#6D28D9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 100H300M0 66H300M0 33H300" stroke="#ECECF1" />
        <path d={aire} fill="url(#fi31-aire)" />
        <path d={trace} stroke="#6D28D9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        className="absolute size-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D28D9] shadow-[0_0_0_5px_rgba(109,40,217,0.18)]"
        style={{ left: `${(dernier[0] / 300) * 100}%`, top: `${(dernier[1] / 110) * 100}%` }}
      />
    </div>
  );
}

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
            {(a.variation) && (<div className={`${a.variation.startsWith('-') ? 'bg-[#FEE2E2]' : 'bg-[var(--color/badge-positive-bg,#ede7f6)]'} content-stretch flex items-center justify-center px-[10px] py-[4px] relative rounded-[999px] shrink-0`} data-node-id="246:10649" data-name="Badge · +12 %">
              <p className={`[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[12px] whitespace-nowrap ${a.variation.startsWith('-') ? 'text-[#B91C1C]' : 'text-[color:var(--color/badge-positive-text,#5b21b6)]'}`} data-node-id="I246:10649;241:9971">
                {a.variation}
              </p>
            </div>)}
          </div>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#4b5563] text-[12px] whitespace-nowrap" data-node-id="246:10651">
            {a.detail}
          </p>
        </div>
        <div className="bg-white content-stretch flex flex-col gap-[8px] items-start overflow-visible p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="246:10652" data-name="Carte · Évolution du portefeuille">
          <div className="[word-break:break-word] content-stretch flex items-center justify-between lh-auto not-italic overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="246:10653" data-name="Frame">
            <p className="font-sans font-semibold relative shrink-0 text-[#6b7280] text-[11px] tracking-[1px]" data-node-id="246:10654">
              ÉVOLUTION DU PORTEFEUILLE
            </p>
            <p className="font-sans font-bold relative shrink-0 text-[#111827] text-[13px]" data-node-id="246:10655">
              {a.portefeuille}
            </p>
          </div>
          <CourbePortefeuille points={a.courbe} />
        </div>
        <div className="bg-white content-stretch flex flex-col items-start overflow-visible p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-node-id="246:10661" data-name="Carte · Décaissements par mois">
          <BarresVerticales barres={a.barres} />
        </div>
        <div className="bg-white content-stretch flex flex-col items-start overflow-visible p-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-name="Carte · Variation mensuelle">
          <BarresSigne points={a.variations} />
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" />
    </div>
  );
}
