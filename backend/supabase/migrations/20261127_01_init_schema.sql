-- TrustFund initial schema (PostgreSQL / Supabase).
-- Apply in the Supabase SQL editor or via the Supabase CLI, in filename order.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_profile_role_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.role() = 'service_role' THEN
      RETURN NEW;
    END IF;
    IF NOT EXISTS (
      SELECT 1
      FROM public.profiles AS actor
      WHERE actor.id = auth.uid()
        AND actor.role = 'admin'
    ) THEN
      RAISE EXCEPTION 'Changing role is not allowed';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'beneficiary'
    CHECK (role IN ('beneficiary', 'sponsor', 'supplier', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER profiles_enforce_role_change
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.enforce_profile_role_change();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role text;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'beneficiary');
  IF requested_role NOT IN ('beneficiary', 'sponsor', 'supplier') THEN
    requested_role := 'beneficiary';
  END IF;

  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    requested_role
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------

CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  beneficiary_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  sponsor_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  location_name TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  geofence_radius_m INTEGER NOT NULL DEFAULT 200 CHECK (geofence_radius_m > 0),
  requested_amount NUMERIC(20, 6) NOT NULL CHECK (requested_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'USDC',
  displayed_currency TEXT NOT NULL DEFAULT 'FCFA',
  total_funded NUMERIC(20, 6) NOT NULL DEFAULT 0 CHECK (total_funded >= 0),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN (
      'draft',
      'pending_review',
      'approved',
      'funded',
      'active',
      'completed',
      'cancelled',
      'rejected'
    )),
  solana_project_pda TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX projects_beneficiary_id_idx ON public.projects (beneficiary_id);
CREATE INDEX projects_sponsor_id_idx ON public.projects (sponsor_id);
CREATE INDEX projects_status_idx ON public.projects (status);

CREATE TRIGGER projects_set_updated_at
BEFORE UPDATE ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- suppliers
-- ---------------------------------------------------------------------------

CREATE TABLE public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  category TEXT NOT NULL DEFAULT '',
  wallet_address TEXT NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  verification_method TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- project_suppliers (whitelist)
-- ---------------------------------------------------------------------------

CREATE TABLE public.project_suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  supplier_id UUID NOT NULL REFERENCES public.suppliers (id) ON DELETE RESTRICT,
  approved_by UUID NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, supplier_id)
);

CREATE INDEX project_suppliers_supplier_id_idx ON public.project_suppliers (supplier_id);

-- ---------------------------------------------------------------------------
-- tranches
-- ---------------------------------------------------------------------------

CREATE TABLE public.tranches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  supplier_id UUID NOT NULL REFERENCES public.suppliers (id) ON DELETE RESTRICT,
  tranche_number INTEGER NOT NULL CHECK (tranche_number > 0),
  description TEXT NOT NULL DEFAULT '',
  amount NUMERIC(20, 6) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'USDC',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN (
      'pending',
      'awaiting_proof',
      'proof_submitted',
      'under_review',
      'approved',
      'released',
      'rejected',
      'cancelled'
    )),
  due_date TIMESTAMPTZ,
  solana_proof_pda TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, tranche_number)
);

CREATE INDEX tranches_project_id_idx ON public.tranches (project_id);
CREATE INDEX tranches_supplier_id_idx ON public.tranches (supplier_id);

CREATE TRIGGER tranches_set_updated_at
BEFORE UPDATE ON public.tranches
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- proofs (image bytes live in Storage, not in this table)
-- ---------------------------------------------------------------------------

CREATE TABLE public.proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tranche_id UUID NOT NULL REFERENCES public.tranches (id) ON DELETE CASCADE,
  beneficiary_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  storage_path TEXT NOT NULL,
  file_sha256 TEXT NOT NULL,
  perceptual_hash TEXT NOT NULL,
  proof_hash TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  captured_at TIMESTAMPTZ,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  capture_source TEXT NOT NULL DEFAULT '',
  device_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN (
      'pending',
      'processing',
      'approved',
      'manual_review',
      'rejected',
      'failed'
    )),
  lia_score INTEGER CHECK (lia_score IS NULL OR (lia_score >= 0 AND lia_score <= 100)),
  lia_decision TEXT,
  lia_report JSONB,
  solana_proof_pda TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (file_sha256)
);

CREATE INDEX proofs_tranche_id_idx ON public.proofs (tranche_id);
CREATE INDEX proofs_beneficiary_id_idx ON public.proofs (beneficiary_id);
CREATE INDEX proofs_perceptual_hash_idx ON public.proofs (perceptual_hash);

-- ---------------------------------------------------------------------------
-- transactions
-- ---------------------------------------------------------------------------

CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects (id) ON DELETE RESTRICT,
  tranche_id UUID REFERENCES public.tranches (id) ON DELETE SET NULL,
  sponsor_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  supplier_id UUID REFERENCES public.suppliers (id) ON DELETE SET NULL,
  transaction_type TEXT NOT NULL
    CHECK (transaction_type IN ('deposit', 'release', 'refund')),
  amount NUMERIC(20, 6) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'USDC',
  displayed_amount_fcfa NUMERIC(20, 6),
  solana_signature TEXT,
  source_wallet TEXT,
  destination_wallet TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'submitted', 'confirmed', 'failed')),
  confirmed_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  audio_storage_path TEXT,
  audio_text_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX transactions_solana_signature_uidx
  ON public.transactions (solana_signature)
  WHERE solana_signature IS NOT NULL;

CREATE INDEX transactions_project_id_idx ON public.transactions (project_id);
CREATE INDEX transactions_tranche_id_idx ON public.transactions (tranche_id);

-- ---------------------------------------------------------------------------
-- audit_logs
-- ---------------------------------------------------------------------------

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  actor_role TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX audit_logs_resource_idx ON public.audit_logs (resource_type, resource_id);
CREATE INDEX audit_logs_actor_id_idx ON public.audit_logs (actor_id);

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT false,
  related_resource_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX notifications_user_id_unread_idx
  ON public.notifications (user_id, is_read);
