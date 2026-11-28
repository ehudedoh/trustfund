/** Espace administrateur sur cet appareil : inscriptions, litiges, suspensions (cahier §2.4 et §9.4). */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { Saisie, SaisieTexte } from '../../components/ui/Saisie';
import { useSessionApp } from '../../app/sessionContext';
import { comptesService } from '../../services/comptes';
import { dossiersService } from '../../services/dossiers';
import { afficherTel } from '../../services/format';
import { libellesRoles } from '../../data/types';

export default function Admin() {
  const navigate = useNavigate();
  const { etat } = useSessionApp();
  const [motifs, setMotifs] = useState<Record<string, string>>({});
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [suspensions, setSuspensions] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState('');

  const attente = etat.comptes.filter((c) => c.role === 'fournisseur' && (c.statutInscription === 'en_attente' || c.statutInscription === 'a_corriger'));
  const litiges = etat.dossiers.filter((d) => d.litige && !d.litige.traiteLe);

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] flex size-full flex-col" data-name="Administration">
      <div className="tf-statusbar relative h-[62px] w-full shrink-0">
        <p className="absolute left-[28px] top-[22px] font-sans text-[17px] font-semibold text-[color:var(--color\/text,#111827)]">9:41</p>
        <div className="absolute left-[134px] top-[11px] h-[36px] w-[126px] rounded-[18px] bg-black" />
        <p className="absolute left-[300px] top-[26px] whitespace-pre font-sans text-[12px] font-medium text-[color:var(--color\/text,#111827)]">{`5G  ●●●●`}</p>
      </div>
      <div className="flex min-h-0 w-full flex-1 flex-col gap-[16px] overflow-y-auto px-[20px] pb-[24px] pt-[16px]">
        <LogoMarque size={28} />
        <div>
          <p className="font-logo text-[26px] font-bold leading-[32px] text-[color:var(--color\/text,#111827)]">Administration</p>
          <p className="mt-[6px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]" data-erreur={erreur ? '1' : undefined}>
            {erreur || 'Valider les fournisseurs, trancher les litiges, suspendre un compte. Les critères de vérification restent à définir.'}
          </p>
        </div>

        <section className="flex flex-col gap-[8px]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Inscriptions fournisseurs</p>
          {attente.length === 0 && <p className="font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]">Aucune inscription en attente.</p>}
          {attente.map((c) => (
            <article key={c.id} className="flex flex-col gap-[8px] rounded-[16px] bg-white p-[16px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
              <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">{c.nomFournisseur || c.structure}</p>
              <p className="font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
                {c.activite || 'Activité non précisée'} · {c.zoneIntervention || c.ville} · {afficherTel(c.telephone)}
                {c.compteSolana ? ` · ${c.compteSolana}` : ''}
              </p>
              <Saisie className="w-full font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]" valeur={motifs[c.id] ?? ''} onValeur={(x) => setMotifs((p) => ({ ...p, [c.id]: x }))} aria-label="Motif de correction" placeholder="Motif si l’inscription est à corriger" />
              <div className="flex gap-[8px]">
                <button type="button" className="h-[44px] flex-1 rounded-[50px] bg-[var(--role\/primary,#6d28d9)] text-[14px] font-medium text-white" onClick={() => { setErreur(''); comptesService.validerFournisseur(c.telephone); }}>
                  Valider
                </button>
                <button type="button" className="h-[44px] flex-1 rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[14px] font-medium text-[var(--color\/brand,#6d28d9)]" onClick={() => {
                  const motif = (motifs[c.id] ?? '').trim();
                  if (!motif) return setErreur('Indiquez le motif de correction.');
                  setErreur('');
                  comptesService.refuserFournisseur(c.telephone, motif);
                }}>
                  À corriger
                </button>
              </div>
            </article>
          ))}
        </section>

        <section className="flex flex-col gap-[8px]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Litiges ouverts</p>
          {litiges.length === 0 && <p className="font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]">Aucun litige en cours.</p>}
          {litiges.map((d) => (
            <article key={d.id} className="flex flex-col gap-[8px] rounded-[16px] bg-white p-[16px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
              <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">{d.id} · {d.litige?.motif}</p>
              <p className="font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
                Ouvert par : {d.litige ? libellesRoles[d.litige.ouvertPar] : ''}. {d.litige?.description}
              </p>
              <SaisieTexte className="w-full font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]" valeur={decisions[d.id] ?? ''} onValeur={(x) => setDecisions((p) => ({ ...p, [d.id]: x }))} aria-label="Décision motivée" placeholder="Décision motivée, consignée dans le dossier" />
              <button type="button" className="flex h-[44px] w-full items-center justify-center rounded-[50px] bg-[var(--role\/primary,#6d28d9)] text-[14px] font-medium text-white" onClick={() => {
                const r = dossiersService.traiterLitige(d.id, decisions[d.id] ?? '');
                if (!r.ok) return setErreur(r.erreur);
                setErreur('');
              }}>
                Trancher le litige
              </button>
            </article>
          ))}
        </section>

        <section className="flex flex-col gap-[8px]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Comptes</p>
          {etat.comptes.length === 0 && <p className="font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]">Aucun compte sur cet appareil.</p>}
          {etat.comptes.map((c) => (
            <article key={c.id} className="flex flex-col gap-[8px] rounded-[16px] bg-white p-[16px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
              <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">{c.prenom} {c.nom}</p>
              <p className="font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
                {libellesRoles[c.role]} · {afficherTel(c.telephone)}{c.suspendu ? ` · suspendu : ${c.suspendu.motif}` : ''}
              </p>
              {c.suspendu ? (
                <button type="button" className="flex h-[44px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[14px] font-medium text-[var(--color\/brand,#6d28d9)]" onClick={() => comptesService.reactiver(c.id)}>
                  Réactiver
                </button>
              ) : (
                <>
                  <Saisie className="w-full font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]" valeur={suspensions[c.id] ?? ''} onValeur={(x) => setSuspensions((p) => ({ ...p, [c.id]: x }))} aria-label="Motif de suspension" placeholder="Motif de suspension" />
                  <button type="button" className="flex h-[44px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[14px] font-medium text-[var(--color\/danger,#b91c1c)]" onClick={() => {
                    const motif = (suspensions[c.id] ?? '').trim();
                    if (!motif) return setErreur('Indiquez le motif de suspension.');
                    setErreur('');
                    comptesService.suspendre(c.id, motif);
                  }}>
                    Suspendre
                  </button>
                </>
              )}
            </article>
          ))}
        </section>

        <button type="button" onClick={() => navigate(-1)} className="flex h-[52px] w-full shrink-0 items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[16px] font-medium text-[var(--color\/brand,#6d28d9)]">
          Retour
        </button>
      </div>
    </div>
  );
}
