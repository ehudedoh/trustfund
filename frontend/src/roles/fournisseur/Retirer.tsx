/** Retrait du solde fournisseur. Seul l’argent déjà versé sur ce compte peut sortir. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { Saisie } from '../../components/ui/Saisie';
import { useSessionApp } from '../../app/sessionContext';
import { caisseService, montantFcfa, type MoyenCaisse, soldeDe } from '../../services/caisse';
import { afficherTel, formatFcfa } from '../../services/format';

const MOYENS: { id: Exclude<MoyenCaisse, 'virement'>; libelle: string }[] = [
  { id: 'flooz', libelle: 'Flooz' },
  { id: 'tmoney', libelle: 'T-Money' },
];

export default function Retirer() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const solde = compte ? soldeDe(etat.mouvements, compte.id) : 0;
  const [montant, setMontant] = useState('');
  const [moyen, setMoyen] = useState<Exclude<MoyenCaisse, 'virement'>>('flooz');
  const [telephone, setTelephone] = useState(compte ? afficherTel(compte.telephone) : '');
  const [erreur, setErreur] = useState('');
  const [fait, setFait] = useState('');

  const envoyer = () => {
    if (!compte) return;
    const n = montantFcfa(montant);
    if (n === null) {
      setErreur('Indiquez un montant entier, en FCFA.');
      return;
    }
    const r = caisseService.retirer(compte.id, n, moyen, telephone);
    if (!r.ok) {
      setErreur(r.erreur);
      setFait('');
      return;
    }
    setErreur('');
    setFait(`${formatFcfa(n)} partent vers ${telephone || 'votre numéro'}.`);
    setMontant('');
  };

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] flex size-full flex-col" data-name="Retirer le solde">
      <div className="tf-statusbar relative h-[62px] w-full shrink-0">
        <p className="absolute left-[28px] top-[22px] font-sans text-[17px] font-semibold text-[color:var(--color\/text,#111827)]">9:41</p>
        <div className="absolute left-[134px] top-[11px] h-[36px] w-[126px] rounded-[18px] bg-black" />
        <p className="absolute left-[300px] top-[26px] whitespace-pre font-sans text-[12px] font-medium text-[color:var(--color\/text,#111827)]">{`5G  ●●●●`}</p>
      </div>
      <div className="flex min-h-0 w-full flex-1 flex-col gap-[16px] overflow-y-auto px-[20px] pb-[24px] pt-[16px]">
        <LogoMarque size={28} />
        <div>
          <p className="font-logo text-[26px] font-bold leading-[32px] text-[color:var(--color\/text,#111827)]">Retirer le solde</p>
          <p className="mt-[6px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
            {`Solde retirable ${formatFcfa(solde)}. Il correspond aux versements reçus, moins les retraits déjà faits.`}
          </p>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Montant</p>
          <Saisie
            className="mt-[8px] w-full font-sans text-[16px] text-[color:var(--color\/text,#111827)]"
            valeur={montant}
            onValeur={setMontant}
            inputMode="numeric"
            aria-label="Montant à retirer"
            placeholder="50000"
          />
          <button
            type="button"
            onClick={() => setMontant(solde > 0 ? String(solde) : '')}
            className="mt-[12px] rounded-[50px] bg-[var(--role\/soft,#ede7fb)] px-[12px] py-[6px] font-sans text-[13px] font-medium text-[color:var(--role\/primary,#6d28d9)]"
          >
            Tout retirer
          </button>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Recevoir sur</p>
          <div className="mt-[12px] flex gap-[8px]">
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
          <Saisie
            className="mt-[12px] w-full font-sans text-[16px] text-[color:var(--color\/text,#111827)]"
            valeur={telephone}
            onValeur={setTelephone}
            inputMode="tel"
            aria-label="Numéro de réception"
            placeholder="90 24 61 18"
          />
        </div>
        {erreur && (
          <p className="font-sans text-[13px] leading-[18px] text-[color:var(--color\/danger,#b91c1c)]" data-erreur="1">{erreur}</p>
        )}
        {fait && (
          <p className="font-sans text-[13px] leading-[18px] text-[color:var(--role\/primary-dark,#4c1d95)]">
            {`${fait} Solde restant : ${formatFcfa(solde)}.`}
          </p>
        )}
        <button type="button" onClick={envoyer} className="flex h-[52px] w-full items-center justify-center rounded-[50px] bg-[var(--role\/primary,#6d28d9)] text-[16px] font-medium text-white">
          Retirer
        </button>
        <button type="button" onClick={() => navigate('/fournisseur/f-20')} className="flex h-[52px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[16px] font-medium text-[var(--color\/brand,#6d28d9)]">
          Retour à l’accueil
        </button>
      </div>
    </div>
  );
}
