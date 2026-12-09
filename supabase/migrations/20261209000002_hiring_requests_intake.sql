-- Hiring requests: the website form could not insert (RLS had no INSERT policy) and admins had no read policy.
-- Submissions now go through the submit-hiring-request edge function (service role), so the table stays closed to direct anonymous inserts.
ALTER TABLE public.employer_hiring_requests
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS contact_name text,
  ADD COLUMN IF NOT EXISTS job_title text,
  ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}'::jsonb;

DROP POLICY IF EXISTS "Admins can read hiring requests" ON public.employer_hiring_requests;
CREATE POLICY "Admins can read hiring requests" ON public.employer_hiring_requests
  FOR SELECT TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update hiring requests" ON public.employer_hiring_requests;
CREATE POLICY "Admins can update hiring requests" ON public.employer_hiring_requests
  FOR UPDATE TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- Include the source and country in the staff alert.
CREATE OR REPLACE FUNCTION public.alert_hiring_request() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  BEGIN
    INSERT INTO public.staff_alerts (kind, title, body, link)
    VALUES (
      'hiring_request',
      'New hiring request: ' || left(coalesce(NEW.company_name, NEW.email), 80),
      left(NEW.source || ' · ' || coalesce(NEW.quantity::text || ' x ', '') || NEW.role || ' · ' || coalesce(NEW.target_country, 'country not set'), 200),
      '/admin-recruitly-secure?tab=hiring'
    );
  EXCEPTION WHEN OTHERS THEN NULL; END;
  RETURN NEW;
END $$;
