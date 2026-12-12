-- Outreach tracker for employers Recruitly Group contacts (admin only).
CREATE TABLE IF NOT EXISTS public.employer_prospects (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company         text NOT NULL,
  country         text,
  sector          text,
  contact_name    text,
  contact_role    text,
  email           text,
  phone           text,
  source          text,
  status          text NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','replied','meeting','brief_received','won','lost')),
  next_follow_up  date,
  notes           text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.employer_prospects ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "employer prospects admin all" ON public.employer_prospects FOR ALL TO authenticated
    USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE INDEX IF NOT EXISTS employer_prospects_status_idx ON public.employer_prospects (status, next_follow_up);
