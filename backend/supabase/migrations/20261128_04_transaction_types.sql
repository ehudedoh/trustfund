-- Allow on-chain instruction kinds in the off-chain transaction log.
-- Store Solana wallets off-chain (never on the program accounts as PII beyond pubkeys).

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS beneficiary_wallet TEXT,
  ADD COLUMN IF NOT EXISTS sponsor_wallet TEXT;

ALTER TABLE public.transactions
  DROP CONSTRAINT IF EXISTS transactions_transaction_type_check;

ALTER TABLE public.transactions
  ADD CONSTRAINT transactions_transaction_type_check
  CHECK (transaction_type IN (
    'deposit',
    'release',
    'refund',
    'create_project',
    'submit_proof',
    'attest_score',
    'approve'
  ));
