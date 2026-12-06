-- Application pipeline: stage history, candidate tracking code, login-free status lookup.
-- Builds on job_applications.status (no new vocabulary in the DB; stages are defined in src/lib/pipeline.ts).

ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS tracking_code text;

UPDATE public.job_applications
SET tracking_code = upper(substr(md5(id::text || random()::text), 1, 8))
WHERE tracking_code IS NULL;

ALTER TABLE public.job_applications
  ALTER COLUMN tracking_code SET DEFAULT upper(substr(md5(gen_random_uuid()::text), 1, 8));
CREATE UNIQUE INDEX IF NOT EXISTS job_applications_tracking_code_key ON public.job_applications (tracking_code);

CREATE TABLE IF NOT EXISTS public.application_stage_log (
  id             bigserial PRIMARY KEY,
  application_id uuid NOT NULL REFERENCES public.job_applications(id) ON DELETE CASCADE,
  from_status    text,
  to_status      text NOT NULL,
  changed_by     uuid,
  changed_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS application_stage_log_app_idx ON public.application_stage_log (application_id, changed_at);

ALTER TABLE public.application_stage_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admins read stage log" ON public.application_stage_log;
CREATE POLICY "admins read stage log" ON public.application_stage_log
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.log_application_stage()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.application_stage_log (application_id, from_status, to_status, changed_by)
    VALUES (NEW.id, NULL, NEW.status, auth.uid());
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.application_stage_log (application_id, from_status, to_status, changed_by)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid());
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS job_applications_stage_log_trg ON public.job_applications;
CREATE TRIGGER job_applications_stage_log_trg
  AFTER INSERT OR UPDATE OF status ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.log_application_stage();

-- Seed history for existing rows so the timeline is never empty.
INSERT INTO public.application_stage_log (application_id, from_status, to_status, changed_at)
SELECT a.id, NULL, a.status, a.created_at FROM public.job_applications a
WHERE NOT EXISTS (SELECT 1 FROM public.application_stage_log l WHERE l.application_id = a.id);

-- Login-free lookup: tracking code + last 4 digits of the WhatsApp/Telegram number given on the form.
-- Returns only stage data, never personal details. Misses are slowed down to blunt guessing.
CREATE OR REPLACE FUNCTION public.track_application(p_code text, p_last4 text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.job_applications; hist jsonb;
BEGIN
  SELECT * INTO a FROM public.job_applications
  WHERE tracking_code = upper(btrim(p_code))
    AND length(btrim(p_last4)) = 4
    AND (right(regexp_replace(coalesce(whatsapp_number, ''), '\D', '', 'g'), 4) = btrim(p_last4)
      OR right(regexp_replace(coalesce(telegram_number, ''), '\D', '', 'g'), 4) = btrim(p_last4));
  IF NOT FOUND THEN
    PERFORM pg_sleep(0.6);
    RETURN NULL;
  END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('stage', to_status, 'at', changed_at) ORDER BY changed_at), '[]'::jsonb)
    INTO hist FROM public.application_stage_log WHERE application_id = a.id;
  RETURN jsonb_build_object(
    'position', a.position_applied, 'country', a.country_applied, 'stage', a.status,
    'applied_at', a.created_at, 'updated_at', a.updated_at, 'history', hist);
END $$;

REVOKE ALL ON FUNCTION public.track_application(text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.track_application(text, text) TO anon, authenticated;
