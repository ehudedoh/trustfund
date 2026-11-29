// F-40 · Notification push · écran verrouillé · iOS — généré depuis Figma (nœud 246:10514), fichier aknR4aqtzydmr2nDoQcutR.
// Ne pas modifier à la main : la maquette Figma fait foi.
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { cibleNotif, quandNotif } from '../../services/notifs';
import type { NotificationLocale } from '../../data/types';
export default function F40NotificationPushEcranVerrouilleIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const [n0, n1] = etat.notifications.filter((n) => n.compteId === compte?.id).sort((a, b) => b.date.localeCompare(a.date));
  const maintenant = new Date();
  // écran verrouillé : « maintenant », « il y a 2 h », sinon la date courte
  const ilYa = (iso: string) => {
    const min = Math.round((maintenant.getTime() - new Date(iso).getTime()) / 60000);
    if (min < 60) return 'maintenant';
    if (min < 24 * 60) return `il y a ${Math.floor(min / 60)} h`;
    return quandNotif({ date: iso } as NotificationLocale);
  };
  const jourLong = maintenant.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Lome' });
  const heure = maintenant.toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Lome' }).replace(/^0/, '');
  const ouvrir = (n?: typeof n0) => {
    if (!n) return;
    if (n.dossierId) courantService.ouvrirDossier(n.dossierId);
    if (n.ref) courantService.maj({ resume: n.ref });
    navigate(cibleNotif('fournisseur', n));
  };
  useActions({ '246:10524': () => ouvrir(n0), '246:10533': () => ouvrir(n1) });
  return (
    <div className="bg-[#1f1530] content-stretch flex flex-col items-start relative size-full" data-node-id="246:10514" data-name="F-40 · Notification push · écran verrouillé · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-node-id="246:10515" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-white top-[22px] whitespace-nowrap" data-node-id="I246:10515;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I246:10515;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-white top-[26px] whitespace-pre" data-node-id="I246:10515;86:6">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px overflow-clip pb-[16px] pt-[8px] px-[20px] relative w-full" data-node-id="246:10519" data-name="Contenu">
        <div className="[word-break:break-word] content-stretch flex flex-col items-center lh-auto not-italic overflow-clip pt-[24px] relative shrink-0 w-full whitespace-nowrap" data-node-id="246:10520" data-name="Horloge">
          <p className="font-sans font-medium relative shrink-0 text-[#e5e7eb] text-[17px]" data-node-id="246:10521">
            {jourLong}
          </p>
          <p className="font-sans font-bold relative shrink-0 text-[88px] text-white" data-node-id="246:10522">
            {heure}
          </p>
        </div>
        <div className="h-[140px] relative shrink-0 w-full" data-node-id="246:10523" data-name="Espace" />
        {(n0) && (<div className="bg-[rgba(255,255,255,0.92)] content-stretch flex flex-col gap-[4px] items-start overflow-clip px-[14px] py-[12px] relative rounded-[22px] shrink-0 w-full" data-node-id="246:10524" data-name="Notification push · TrustFund">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="246:10525" data-name="Frame">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[6px] shrink-0 size-[22px]" data-node-id="246:10526" data-name="Icône app">
              <div className="[word-break:break-word] flex flex-col font-sans font-extrabold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-center text-white whitespace-nowrap" data-node-id="246:10527">
                <p className="lh-auto">T</p>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#4b5563] text-[11px] tracking-[1px] whitespace-nowrap" data-node-id="246:10528">
              TRUSTFUND
            </p>
            <div className="flex-[1_0_0] h-px min-w-px relative" data-node-id="246:10529" data-name="Frame" />
            <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10530">
              {n0 ? ilYa(n0.date) : ''}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#111827] text-[14px] w-full" data-node-id="246:10531">
            {n0?.titre ?? ''}
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#374151] text-[13px] w-full" data-node-id="246:10532">
            {n0?.message ?? ''}
          </p>
        </div>)}
        {(n1) && (<div className="bg-[rgba(255,255,255,0.92)] content-stretch flex flex-col gap-[4px] items-start overflow-clip px-[14px] py-[12px] relative rounded-[22px] shrink-0 w-full" data-node-id="246:10533" data-name="Notification push · TrustFund">
          <div className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0 w-full" data-node-id="246:10534" data-name="Frame">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[6px] shrink-0 size-[22px]" data-node-id="246:10535" data-name="Icône app">
              <div className="[word-break:break-word] flex flex-col font-sans font-extrabold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-center text-white whitespace-nowrap" data-node-id="246:10536">
                <p className="lh-auto">T</p>
              </div>
            </div>
            <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#4b5563] text-[11px] tracking-[1px] whitespace-nowrap" data-node-id="246:10537">
              TRUSTFUND
            </p>
            <div className="flex-[1_0_0] h-px min-w-px relative" data-node-id="246:10538" data-name="Frame" />
            <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[11px] whitespace-nowrap" data-node-id="246:10539">
              {n1 ? ilYa(n1.date) : ''}
            </p>
          </div>
          <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[#111827] text-[14px] w-full" data-node-id="246:10540">
            {n1?.titre ?? ''}
          </p>
          <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#374151] text-[13px] w-full" data-node-id="246:10541">
            {n1?.message ?? ''}
          </p>
        </div>)}
        <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#9ca3af] text-[12px] text-center w-full" data-node-id="246:10542">
          App fermée · notification reçue via Web Push
        </p>
      </div>
      <div className="content-stretch flex h-[28px] items-center justify-center relative shrink-0 w-[393px]" data-node-id="246:10543" data-name="Indicateur d’accueil iOS">
        <div className="bg-white h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="I246:10543;86:8" data-name="Barre" />
      </div>
    </div>
  );
}
