/** Recharge du compte financier. L’argent entre dans la caisse, puis part vers le fournisseur au versement. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { Saisie } from '../../components/ui/Saisie';
import { useSessionApp } from '../../app/sessionContext';
import { caisseService, libelleMoyen, montantFcfa, type MoyenCaisse, MOYENS, soldeDe } from '../../services/caisse';
import { formatFcfa } from '../../services/format';

const MONTANTS = [50_000, 100_000, 500_000, 1_000_000];

export default function Recharger() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const solde = compte ? soldeDe(etat.mouvements, compte.id) : 0;
  const [montant, setMontant] = useState('');
  const [moyen, setMoyen] = useState<MoyenCaisse>('flooz');
  const [reference, setReference] = useState('');
  const [erreur, setErreur] = useState('');
  const [fait, setFait] = useState(false);

  const envoyer = () => {
    if (!compte) return;
    const n = montantFcfa(montant);
    if (n === null) {
      setErreur('Indiquez un montant entier, en FCFA.');
      return;
    }
    const r = caisseService.recharger(compte.id, n, moyen, reference);
    if (!r.ok) {
      setErreur(r.erreur);
      return;
    }
    setErreur('');
    setFait(true);
  };

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] flex size-full flex-col" data-name="Recharger le compte">
      <div className="tf-statusbar relative h-[62px] w-full shrink-0">
        <p className="absolute left-[28px] top-[22px] font-sans text-[17px] font-semibold text-[color:var(--color\/text,#111827)]">9:41</p>
        <div className="absolute left-[134px] top-[11px] h-[36px] w-[126px] rounded-[18px] bg-black" />
        <p className="absolute left-[300px] top-[26px] whitespace-pre font-sans text-[12px] font-medium text-[color:var(--color\/text,#111827)]">{`5G  ●●●●`}</p>
      </div>
      <div className="flex min-h-0 w-full flex-1 flex-col gap-[16px] overflow-y-auto px-[20px] pb-[24px] pt-[16px]">
        <LogoMarque size={28} />
        <div>
          <p className="font-logo text-[26px] font-bold leading-[32px] text-[color:var(--color\/text,#111827)]">Recharger le compte</p>
          <p className="mt-[6px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
            {`Solde disponible ${formatFcfa(solde)}. Ce montant sert aux versements vers les fournisseurs.`}
          </p>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Montant</p>
          <Saisie
            className="mt-[8px] w-full font-sans text-[16px] text-[color:var(--color\/text,#111827)]"
            valeur={montant}
            onValeur={setMontant}
            inputMode="numeric"
            aria-label="Montant à recharger"
            placeholder="100000"
          />
          <div className="mt-[12px] flex flex-wrap gap-[8px]">
            {MONTANTS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMontant(String(m))}
                className="rounded-[50px] bg-[var(--role\/soft,#ede7fb)] px-[12px] py-[6px] font-sans text-[13px] font-medium text-[color:var(--role\/primary,#6d28d9)]"
              >
                {formatFcfa(m)}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Moyen</p>
          <div className="mt-[12px] flex flex-wrap gap-[8px]">
            {MOYENS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMoyen(m.id)}
                className={moyen === m.id
                  ? 'rounded-[50px] bg-[var(--role\/primary,#6d28d9)] px-[14px] py-[8px] font-sans text-[13px] font-medium text-white'
                  : 'rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white px-[14px] py-[8px] font-sans text-[13px] font-medium text-[color:var(--color\/text,#111827)]'}
              >
                {m.libelle}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Référence du dépôt</p>
          <Saisie
            className="mt-[8px] w-full font-sans text-[16px] text-[color:var(--color\/text,#111827)]"
            valeur={reference}
            onValeur={setReference}
            aria-label="Référence du dépôt"
            placeholder="FLZ-20481"
          />
          <p className="mt-[8px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
            {`La référence ${libelleMoyen(moyen)} reste sur le reçu. Elle permet de retrouver le dépôt.`}
          </p>
        </div>
        {erreur && (
          <p className="font-sans text-[13px] leading-[18px] text-[color:var(--color\/danger,#b91c1c)]" data-erreur="1">{erreur}</p>
        )}
        {fait && (
          <p className="font-sans text-[13px] leading-[18px] text-[color:var(--role\/primary-dark,#4c1d95)]">
            {`Recharge enregistrée. Nouveau solde : ${formatFcfa(solde)}.`}
          </p>
        )}
        <button type="button" onClick={envoyer} className="flex h-[52px] w-full items-center justify-center rounded-[50px] bg-[var(--role\/primary,#6d28d9)] text-[16px] font-medium text-white">
          Enregistrer la recharge
        </button>
        <button type="button" onClick={() => navigate('/financier/fi-18')} className="flex h-[52px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[16px] font-medium text-[var(--color\/brand,#6d28d9)]">
          Retour à l’accueil
        </button>
      </div>
    </div>
  );
}
