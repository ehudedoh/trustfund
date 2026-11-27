-- Private Storage buckets. Image files must not live in PostgreSQL.
-- The API uses the service role (RLS bypass) and issues short-lived signed URLs.
-- Do not add authenticated/anon policies that allow listing these buckets.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'proofs',
    'proofs',
    false,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'audio',
    'audio',
    false,
    10485760,
    ARRAY['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/mp4']
  )
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- No SELECT/INSERT policies for anon or authenticated on these buckets.
-- Absence of a matching policy denies access. service_role bypasses RLS.
