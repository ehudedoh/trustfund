// B-42 · Reçu de transfert (paiement débloqué).
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { RecuTicket } from '../../components/ui/RecuTicket';
import { courantService } from '../../services/courant';
import { partagerRecu, recuBeneficiaire, telechargerRecu, tranchePayee } from '../../services/recu';
import { dossierBeneficiaire } from '../../services/vues';

export default function B42RecuDePaiementPdfIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierBeneficiaire(etat, compte.id, courantService.dossier()) : undefined;
  const t = tranchePayee(d, courantService.lire().tranche);
  const r = d && t ? recuBeneficiaire(etat, d, t) : undefined;
  useEffect(() => {
    if (compte && !r) navigate('/beneficiaire/b-24', { replace: true });
  }, [compte, r, navigate]);
  useActions({
    'name:Btn · Télécharger le reçu (PDF)': () => r && telechargerRecu(r, 'beneficiaire'),
    'name:Btn · Partager le reçu': () => r && void partagerRecu(r, 'beneficiaire'),
  });
  return (
    <div className="tf-recu-page" data-node-id="246:10356" data-name="B-42 · Reçu de transfert">
      <div className="tf-recu-barre">
        <div className="tf-recu-retour" data-node-id="246:10363" data-name="Retour" role="button" tabIndex={0} aria-label="Retour">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path d="M12.5 5L7.5 10L12.5 15" stroke="#111827" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p>Reçu de transfert</p>
      </div>
      <div className="tf-recu-scroll" data-name="Contenu">
        {r && (
          <RecuTicket
            titre="Transfert effectué"
            sousTitre="Merci ! Le paiement est confirmé."
            numero={r.numero}
            date={r.lignes[2]?.[1] ?? ''}
            lignes={[
              { label: 'Dossier', valeur: r.lignes[0]?.[1] ?? '' },
              { label: 'Fournisseur', valeur: r.lignes[1]?.[1] || '—' },
              { label: 'Montant', valeur: r.montant, accent: 'montant' },
            ]}
            moyen={{ libelle: 'Solana', detail: r.lignes[3]?.[1] || 'Confirmé' }}
            code={r.hash || r.numero}
          />
        )}
        <div className="tf-recu-actions">
          <div className="tf-recu-btn tf-recu-btn-primaire" data-name="Btn · Télécharger le reçu (PDF)">
            Télécharger le reçu
          </div>
          <div className="tf-recu-btn tf-recu-btn-secondaire" data-name="Btn · Partager le reçu">
            Partager le reçu
          </div>
        </div>
      </div>
      <div className="tf-homeind content-stretch flex h-[28px] w-full items-center justify-center relative shrink-0" data-name="PWA v2 / Indicateur d’accueil iOS" />
    </div>
  );
}
