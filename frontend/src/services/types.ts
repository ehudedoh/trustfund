export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface EscrowService {
  getBalance(dossierId: string): Promise<ServiceResult<{ amount: number; unlockedPercent: number }>>;
  releaseTranche(dossierId: string, amount: number): Promise<ServiceResult<{ hash: string }>>;
}

export interface WalletService {
  getAddress(): Promise<ServiceResult<{ address: string }>>;
  signMessage(message: string): Promise<ServiceResult<{ signature: string }>>;
}

export interface PaymentsService {
  listTransactions(): Promise<ServiceResult<{ id: string; amount: number; hash: string }[]>>;
  confirmPayment(id: string): Promise<ServiceResult<{ hash: string }>>;
}
