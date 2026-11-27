-- Row Level Security. The FastAPI backend uses the service role key and
-- BYPASSES these policies. RLS protects direct client access (anon / user JWT).
-- API authorization must still be enforced in FastAPI from phase 3 onward.

CREATE OR REPLACE FUNCTION public.current_profile_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_profile_role() = 'admin';
$$;

CREATE OR REPLACE FUNCTION public.is_project_participant(p_project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.projects AS pr
    WHERE pr.id = p_project_id
      AND (
        pr.beneficiary_id = auth.uid()
        OR pr.sponsor_id = auth.uid()
        OR public.is_admin()
      )
  );
$$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tranches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- profiles -----------------------------------------------------------------

CREATE POLICY profiles_select_self_or_admin
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY profiles_update_self
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY profiles_admin_update
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects -----------------------------------------------------------------
-- Sponsors may list approved (and later) projects as a catalogue.
-- Draft / pending_review / rejected stay limited to the beneficiary and admins.

CREATE POLICY projects_select_participant_or_catalogue
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (
    beneficiary_id = auth.uid()
    OR sponsor_id = auth.uid()
    OR public.is_admin()
    OR status IN ('approved', 'funded', 'active', 'completed')
  );

CREATE POLICY projects_insert_beneficiary
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    beneficiary_id = auth.uid()
    AND public.current_profile_role() = 'beneficiary'
  );

CREATE POLICY projects_update_participant_or_admin
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (public.is_project_participant(id))
  WITH CHECK (public.is_project_participant(id));

-- suppliers ----------------------------------------------------------------
-- There is no profile_id on suppliers yet, so a supplier user cannot be
-- bound to a row. Authenticated read; writes are admin-only (and service role).

CREATE POLICY suppliers_select_authenticated
  ON public.suppliers
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY suppliers_admin_write
  ON public.suppliers
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_suppliers --------------------------------------------------------

CREATE POLICY project_suppliers_select_participant
  ON public.project_suppliers
  FOR SELECT
  TO authenticated
  USING (public.is_project_participant(project_id) OR public.is_admin());

CREATE POLICY project_suppliers_write_sponsor_or_admin
  ON public.project_suppliers
  FOR ALL
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.projects AS pr
      WHERE pr.id = project_id
        AND pr.sponsor_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.projects AS pr
      WHERE pr.id = project_id
        AND pr.sponsor_id = auth.uid()
    )
  );

-- tranches -----------------------------------------------------------------

CREATE POLICY tranches_select_participant
  ON public.tranches
  FOR SELECT
  TO authenticated
  USING (public.is_project_participant(project_id));

CREATE POLICY tranches_write_participant
  ON public.tranches
  FOR ALL
  TO authenticated
  USING (public.is_project_participant(project_id))
  WITH CHECK (public.is_project_participant(project_id));

-- proofs -------------------------------------------------------------------
-- Least privilege: beneficiary owner, project sponsor, admin.
-- Direct image bytes are in a private Storage bucket, not this table.

CREATE POLICY proofs_select_allowed
  ON public.proofs
  FOR SELECT
  TO authenticated
  USING (
    beneficiary_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.tranches AS t
      JOIN public.projects AS pr ON pr.id = t.project_id
      WHERE t.id = proofs.tranche_id
        AND (pr.sponsor_id = auth.uid() OR pr.beneficiary_id = auth.uid())
    )
  );

CREATE POLICY proofs_insert_beneficiary
  ON public.proofs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    beneficiary_id = auth.uid()
    AND public.current_profile_role() = 'beneficiary'
  );

CREATE POLICY proofs_update_admin
  ON public.proofs
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- transactions -------------------------------------------------------------
-- Clients may read their own financial history. Writes go through the backend.

CREATE POLICY transactions_select_participant
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (
    sponsor_id = auth.uid()
    OR public.is_admin()
    OR public.is_project_participant(project_id)
  );

-- audit_logs ---------------------------------------------------------------

CREATE POLICY audit_logs_select_admin
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- notifications ------------------------------------------------------------

CREATE POLICY notifications_select_own
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY notifications_update_own
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
