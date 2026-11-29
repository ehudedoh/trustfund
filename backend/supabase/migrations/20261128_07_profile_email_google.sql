-- Identité réelle : e-mail Google. Le téléphone reste optionnel (contact).

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS google_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_unique
  ON public.profiles (lower(email))
  WHERE email IS NOT NULL AND email <> '';

CREATE UNIQUE INDEX IF NOT EXISTS profiles_google_id_unique
  ON public.profiles (google_id)
  WHERE google_id IS NOT NULL AND google_id <> '';
