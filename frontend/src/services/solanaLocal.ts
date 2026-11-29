import type { EscrowService, PaymentsService, ServiceResult, WalletService } from './types';
import { apiRequest } from './api';
import { dossiersService } from './dossiers';
import { transactionsService } from './historique';
import { sessionService } from './session';

async function chainStatus(): Promise<ServiceResult<{ ready: boolean; message?: string }>> {
  const r = await apiRequest<{ ready: boolean; message?: string }>('/api/v1/blockchain/status');
  if (!r.ok) return { ok: false, error: r.error };
  return { ok: true, data: r.data };
}

export const escrowService: EscrowService = {
  async getBalance(dossierId) {
    const d = dossiersService.parId(dossierId);
    const amount = d?.montantValide ?? d?.montantDemande ?? 0;
    const paye = d?.tranches.filter((t) => t.etape === 'paye').reduce((a, t) => a + t.montant, 0) ?? 0;
    const unlockedPercent = amount ? Math.round((paye / amount) * 100) : 0;
    return { ok: true, data: { amount, unlockedPercent } };
  },
  async releaseTranche(dossierId, amount) {
    const s = sessionService.actuelle();
    if (!s) return { ok: false, error: 'Non connecté' };
    const d = dossiersService.parId(dossierId);
    const tr = d?.tranches.find((t) => t.montant === amount && t.etape !== 'paye');
    if (!tr) return { ok: false, error: 'Tranche introuvable' };
    const res = await dossiersService.autoriserVersement(dossierId, tr.index, s.compteId);
    if (!res.ok) return { ok: false, error: res.erreur };
    return { ok: true, data: { hash: res.hash } };
  },
};

export const walletService: WalletService = {
  async getAddress() {
    const compte = sessionService.compte();
    if (compte?.compteSolana) return { ok: true, data: { address: compte.compteSolana } };
    return { ok: false, error: 'Aucun portefeuille Solana enregistré sur ce compte.' };
  },
  async signMessage() {
    const status = await chainStatus();
    if (!status.ok) return { ok: false, error: status.error };
    if (!status.data.ready) {
      return { ok: false, error: 'Programme Solana non déployé. Aucune signature fictive.' };
    }
    return { ok: false, error: 'La signature se fait dans le wallet, pas dans la PWA.' };
  },
};

export const paymentsService: PaymentsService = {
  async listTransactions() {
    const r = await apiRequest<{ items: { id: string; amount?: number | string; signature?: string }[] }>(
      '/api/v1/transactions',
    );
    if (r.ok && Array.isArray(r.data.items)) {
      return {
        ok: true,
        data: r.data.items.map((t) => ({
          id: t.id,
          amount: Number(t.amount ?? 0),
          hash: t.signature ?? '',
        })),
      };
    }
    return {
      ok: true,
      data: transactionsService.lister().map((t) => ({
        id: t.id,
        amount: t.montant,
        hash: t.hash,
      })),
    };
  },
  async confirmPayment(id) {
    const t = transactionsService.parId(id);
    if (!t) return { ok: false, error: 'Paiement introuvable (aucune confirmation on-chain fictive).' };
    return { ok: true, data: { hash: t.hash } };
  },
};
