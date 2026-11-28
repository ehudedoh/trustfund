/** Photo du bénéficiaire prise sans réseau : l’heure réelle est gardée, l’envoi reprend tout seul. */
import { useNavigate } from 'react-router-dom';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { dossiersService } from '../../services/dossiers';
import { preuvesService } from '../../services/preuves';
import { formatDateFr } from '../../services/format';
import { dossierBeneficiaire } from '../../services/vues';

export default function PreuveHorsLigne() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const ctx = courantService.lire();
  const d = compte ? dossierBeneficiaire(etat, compte.id, courantService.dossier()) : undefined;
  const meta = ctx.preuveId ? preuvesService.lister().find((m) => m.id === ctx.preuveId) : preuvesService.file()[0];

  const continuer = () => {
    const id = meta?.id;
    const contexte = ctx.preuve;
    courantService.maj({ preuve: undefined, preuveId: undefined });
    if (d && id && contexte === 'complement') {
      dossiersService.fournirComplement(d.id, id);
      return navigate('/beneficiaire/b-25');
    }
    if (d && contexte === 'livraison') {
      const r = dossiersService.constaterLivraison(d.id);
      if (!r.ok) return navigate('/beneficiaire/b-31');
      return navigate(r.cloture ? '/beneficiaire/b-39' : '/beneficiaire/b-23');
    }
    navigate('/beneficiaire/b-23');
  };

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] flex size-full flex-col" data-name="Preuve hors connexion">
      <div className="tf-statusbar relative h-[62px] w-full shrink-0">
        <p className="absolute left-[28px] top-[22px] font-sans text-[17px] font-semibold text-[color:var(--color\/text,#111827)]">9:41</p>
        <div className="absolute left-[134px] top-[11px] h-[36px] w-[126px] rounded-[18px] bg-black" />
        <p className="absolute left-[300px] top-[26px] whitespace-pre font-sans text-[12px] font-medium text-[color:var(--color\/text,#111827)]">{`5G  ●●●●`}</p>
      </div>
      <div className="flex min-h-0 w-full flex-1 flex-col gap-[16px] overflow-y-auto px-[20px] pb-[24px] pt-[16px]">
        <LogoMarque size={28} />
        <div>
          <p className="font-logo text-[26px] font-bold leading-[32px] text-[color:var(--color\/text,#111827)]">Preuve hors connexion</p>
          <p className="mt-[6px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
            Votre capture reste conservée sur l’appareil.
          </p>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Photo enregistrée localement</p>
          <p className="mt-[4px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
            {meta ? `Horodatage réel ${formatDateFr(meta.captureLe)} · étape et dossier associés` : 'Horodatage réel conservé · étape et dossier associés'}
          </p>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">En attente de réseau</p>
          <p className="mt-[4px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
            L’envoi reprend automatiquement dès que la connexion revient, sans changer la date de la prise.
          </p>
        </div>
        <button type="button" onClick={continuer} className="flex h-[52px] w-full items-center justify-center rounded-[50px] bg-[var(--role\/primary,#6d28d9)] text-[16px] font-medium text-white">
          Continuer
        </button>
      </div>
    </div>
  );
}
