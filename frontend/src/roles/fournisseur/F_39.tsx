// F-39 · Reçu de transfert (fonds reçus).
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { RecuTicket } from '../../components/ui/RecuTicket';
import { courantService } from '../../services/courant';
import { partagerRecu, recuFournisseur, telechargerRecu, tranchePayee } from '../../services/recu';
import { dossierFournisseur } from '../../services/vues';

export default function F39RecuDesFondsRecusPdfIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const d = compte ? dossierFournisseur(etat, compte.id, courantService.dossier()) : undefined;
  const t = tranchePayee(d, courantService.lire().tranche);
  const r = d && t ? recuFournisseur(etat, d, t) : undefined;
  useEffect(() => {
    if (compte && !r) navigate('/fournisseur/f-32', { replace: true });
  }, [compte, r, navigate]);
  useActions({
    'name:Btn · Télécharger le reçu (PDF)': () => r && telechargerRecu(r, 'fournisseur'),
    'name:Btn · Partager le reçu': () => r && void partagerRecu(r, 'fournisseur'),
  });
  return (
    <div className="tf-recu-page" data-node-id="246:10461" data-name="F-39 · Reçu de transfert">
      <div className="tf-recu-barre">
        <div className="tf-recu-retour" data-node-id="246:10468" data-name="Retour" role="button" tabIndex={0} aria-label="Retour">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path d="M12.5 5L7.5 10L12.5 15" stroke="#111827" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p>Reçu de transfert</p>
      </div>
      <div className="tf-recu-scroll" data-name="Contenu">
        {r && (
          <RecuTicket
            titre="Transfert reçu"
            sousTitre="Merci ! Les fonds sont sur votre compte."
            numero={r.numero}
            date={r.lignes[2]?.[1] ?? ''}
            lignes={[
              { label: 'Commande', valeur: r.lignes[0]?.[1] ?? '' },
              { label: 'Client', valeur: r.lignes[1]?.[1] || '—' },
              { label: 'Montant', valeur: `+${r.montant}`, accent: 'credit' },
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
