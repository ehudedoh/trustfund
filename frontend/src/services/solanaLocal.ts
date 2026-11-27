import type { EscrowService, PaymentsService, ServiceResult, WalletService } from './types';
import { dossiersService } from './dossiers';
import { genererRefSolana, raccourcirHash } from './format';
import { transactionsService } from './historique';
import { sessionService } from './session';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

async function ok<T>(data: T): Promise<ServiceResult<T>> {
  await delay();
  return { ok: true, data };
}

/** Solana simulé — aucune donnée personnelle on-chain. */
export const escrowService: EscrowService = {
  async getBalance(dossierId) {
    const d = dossiersService.parId(dossierId);
    const amount = d?.montantValide ?? d?.montantDemande ?? 0;
    const paye = d?.tranches.filter((t) => t.etape === 'paye').reduce((a, t) => a + t.montant, 0) ?? 0;
    const unlockedPercent = amount ? Math.round((paye / amount) * 100) : 0;
    return ok({ amount, unlockedPercent });
  },
  async releaseTranche(dossierId, amount) {
    const s = sessionService.actuelle();
    if (!s) return { ok: false, error: 'Non connecté' };
    const d = dossiersService.parId(dossierId);
    const tr = d?.tranches.find((t) => t.montant === amount && t.etape !== 'paye');
    if (!tr) return { ok: false, error: 'Tranche introuvable' };
    const res = dossiersService.autoriserVersement(dossierId, tr.index, s.compteId);
    if (!res.ok) return { ok: false, error: res.erreur };
    return ok({ hash: raccourcirHash(res.hash) });
  },
};

export const walletService: WalletService = {
  async getAddress() {
    return ok({ address: genererRefSolana().slice(0, 32) });
  },
  async signMessage(message) {
    return ok({ signature: genererRefSolana().slice(0, 16) + message.slice(0, 4) });
  },
};

export const paymentsService: PaymentsService = {
  async listTransactions() {
    return ok(
      transactionsService.lister().map((t) => ({
        id: t.id,
        amount: t.montant,
        hash: raccourcirHash(t.hash),
      })),
    );
  },
  async confirmPayment(id) {
    const t = transactionsService.parId(id);
    if (!t) return { ok: false, error: 'Paiement introuvable' };
    return ok({ hash: raccourcirHash(t.hash) });
  },
};
