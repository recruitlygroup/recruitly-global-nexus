-- Staff alert outbox. Triggers only INSERT a row here (cheap, and they never block or fail the original write);
-- the send-staff-alerts edge function emails / webhooks them as a digest.

-- Columns the employer-decision trigger reads. Normally created by migration 3; repeated here (IF NOT EXISTS) so this
-- file can never fail with "column employer_decision does not exist" if it is run first.
ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS employer_decision   text,
  ADD COLUMN IF NOT EXISTS employer_note       text,
  ADD COLUMN IF NOT EXISTS employer_decided_at timestamptz;

CREATE TABLE IF NOT EXISTS public.staff_alerts (
  id         bigserial PRIMARY KEY,
  kind       text NOT NULL,                 -- application_new | employer_decision
  title      text NOT NULL,
  body       text,
  link       text,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at    timestamptz,
  attempts   integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS staff_alerts_unsent_idx ON public.staff_alerts (created_at) WHERE sent_at IS NULL;

ALTER TABLE public.staff_alerts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admins read staff alerts" ON public.staff_alerts;
CREATE POLICY "admins read staff alerts" ON public.staff_alerts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.alert_application_new()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  BEGIN
    INSERT INTO public.staff_alerts (kind, title, body, link)
    VALUES ('application_new',
            'New application: ' || left(coalesce(NEW.full_name, 'Unknown'), 80),
            left(coalesce(NEW.position_applied, '') || CASE WHEN NEW.country_applied IS NOT NULL THEN ' · ' || NEW.country_applied ELSE '' END, 200),
            '/admin-recruitly-secure');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS job_applications_alert_new ON public.job_applications;
CREATE TRIGGER job_applications_alert_new
  AFTER INSERT ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.alert_application_new();

CREATE OR REPLACE FUNCTION public.alert_employer_decision()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.employer_decision IS NOT NULL AND NEW.employer_decision IS DISTINCT FROM OLD.employer_decision THEN
    BEGIN
      INSERT INTO public.staff_alerts (kind, title, body, link)
      VALUES ('employer_decision',
              'Employer ' || CASE NEW.employer_decision WHEN 'interview' THEN 'wants an interview with ' WHEN 'interested' THEN 'is interested in ' ELSE 'passed on ' END
                || left(coalesce(NEW.full_name, 'a candidate'), 80),
              left(coalesce(NEW.position_applied, '') || CASE WHEN NEW.employer_note IS NOT NULL THEN ' · Note: ' || NEW.employer_note ELSE '' END, 400),
              '/admin-recruitly-secure');
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS job_applications_alert_employer ON public.job_applications;
CREATE TRIGGER job_applications_alert_employer
  AFTER UPDATE OF employer_decision ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.alert_employer_decision();

-- Failed deliveries are retried up to 5 times, then left for staff to see in the table.
CREATE OR REPLACE FUNCTION public.bump_alert_attempts(p_ids bigint[])
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.staff_alerts SET attempts = attempts + 1 WHERE id = ANY(p_ids) AND sent_at IS NULL;
$$;
REVOKE ALL ON FUNCTION public.bump_alert_attempts(bigint[]) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bump_alert_attempts(bigint[]) TO service_role;
