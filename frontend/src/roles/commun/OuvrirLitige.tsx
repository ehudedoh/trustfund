/** Ouverture d’un litige par le fournisseur ou le financier (cahier §9.4). Le bénéficiaire utilise B-38. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { Saisie, SaisieTexte } from '../../components/ui/Saisie';
import { useSessionApp } from '../../app/sessionContext';
import { courantService } from '../../services/courant';
import { dossiersService } from '../../services/dossiers';
import { dossierFournisseur } from '../../services/vues';

const RETOUR: Record<string, string> = {
  fournisseur: '/fournisseur/f-36',
  financier: '/financier/fi-28',
};

export default function OuvrirLitige() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const role = compte?.role;
  const d =
    role === 'fournisseur' && compte
      ? dossierFournisseur(etat, compte.id, courantService.dossier())
      : etat.dossiers.find((x) => x.id === courantService.dossier());
  const [v, setV] = useState({ motif: '', description: '' });
  const [erreur, setErreur] = useState('');

  const envoyer = () => {
    if (!d || !role || (role !== 'fournisseur' && role !== 'financier')) {
      setErreur('Aucun dossier en cours.');
      return;
    }
    if (!v.motif.trim() || !v.description.trim()) {
      setErreur('Le motif et la description sont obligatoires.');
      return;
    }
    const r = dossiersService.ouvrirLitige(d.id, role, v.motif.trim(), v.description.trim());
    if (!r.ok) {
      setErreur(r.erreur);
      return;
    }
    navigate(RETOUR[role]);
  };

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] flex size-full flex-col" data-name="Ouvrir un litige">
      <div className="tf-statusbar relative h-[62px] w-full shrink-0">
        <p className="absolute left-[28px] top-[22px] font-sans text-[17px] font-semibold text-[color:var(--color\/text,#111827)]">9:41</p>
        <div className="absolute left-[134px] top-[11px] h-[36px] w-[126px] rounded-[18px] bg-black" />
        <p className="absolute left-[300px] top-[26px] whitespace-pre font-sans text-[12px] font-medium text-[color:var(--color\/text,#111827)]">{`5G  ●●●●`}</p>
      </div>
      <div className="flex min-h-0 w-full flex-1 flex-col gap-[16px] overflow-y-auto px-[20px] pb-[24px] pt-[16px]">
        <LogoMarque size={28} />
        <div>
          <p className="font-logo text-[26px] font-bold leading-[32px] text-[color:var(--color\/text,#111827)]">Ouvrir un litige</p>
          <p className="mt-[6px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]" data-erreur={erreur ? '1' : undefined}>
            {erreur || (d ? `Dossier ${d.id}` : 'Aucun dossier')}
          </p>
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Motif</p>
          <Saisie className="mt-[4px] w-full font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]" valeur={v.motif} onValeur={(x) => setV((p) => ({ ...p, motif: x }))} aria-label="Motif" placeholder="Livraison non conforme" />
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Description du désaccord</p>
          <SaisieTexte className="mt-[4px] w-full font-sans text-[13px] text-[color:var(--color\/text-muted,#4b5563)]" valeur={v.description} onValeur={(x) => setV((p) => ({ ...p, description: x }))} aria-label="Description du désaccord" placeholder="Décrire les quantités ou éléments contestés." />
        </div>
        <div className="rounded-[16px] bg-white p-[20px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
          <p className="font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">Conséquence</p>
          <p className="mt-[4px] font-sans text-[13px] leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
            Le dossier est gelé : aucun nouveau versement avant la décision motivée de l’administrateur.
          </p>
        </div>
        <button type="button" onClick={envoyer} className="flex h-[52px] w-full items-center justify-center rounded-[50px] bg-[var(--role\/primary,#6d28d9)] text-[16px] font-medium text-white">
          Envoyer le litige
        </button>
        <button type="button" onClick={() => navigate(-1)} className="flex h-[52px] w-full items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[16px] font-medium text-[var(--color\/brand,#6d28d9)]">
          Retour au dossier
        </button>
      </div>
    </div>
  );
}
