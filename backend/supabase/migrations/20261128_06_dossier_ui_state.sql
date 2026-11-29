-- Métier PWA : état UI (litige, résumé, complément) + lien fournisseur ↔ profil.

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS ui_state JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.suppliers
  ADD COLUMN IF NOT EXISTS profile_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS suppliers_profile_id_uidx
  ON public.suppliers (profile_id)
  WHERE profile_id IS NOT NULL;
