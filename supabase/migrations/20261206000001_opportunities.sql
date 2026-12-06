-- Structured opportunities on top of job_listings (additive: nothing existing is renamed or dropped).
-- Existing rows stay visible: they are backfilled to publish_state = 'published'.
-- New rows default to 'draft' and need staff sign-off before they can be published.

ALTER TABLE public.job_listings
  ADD COLUMN IF NOT EXISTS slug               text,
  ADD COLUMN IF NOT EXISTS opportunity_type   text NOT NULL DEFAULT 'worker',   -- worker | intern
  ADD COLUMN IF NOT EXISTS employer_name      text,
  ADD COLUMN IF NOT EXISTS employer_country   text,
  ADD COLUMN IF NOT EXISTS source_country     text NOT NULL DEFAULT 'Nepal',
  ADD COLUMN IF NOT EXISTS summary            text,
  ADD COLUMN IF NOT EXISTS description        text,
  ADD COLUMN IF NOT EXISTS responsibilities   text,                             -- one per line
  ADD COLUMN IF NOT EXISTS min_experience_years integer,
  ADD COLUMN IF NOT EXISTS skills             text,                             -- comma separated
  ADD COLUMN IF NOT EXISTS languages          jsonb NOT NULL DEFAULT '[]'::jsonb, -- [{name, level: required|preferred}]
  ADD COLUMN IF NOT EXISTS contract_period    text,
  ADD COLUMN IF NOT EXISTS working_hours      text,
  ADD COLUMN IF NOT EXISTS accommodation      text,
  ADD COLUMN IF NOT EXISTS food               text,
  ADD COLUMN IF NOT EXISTS transport          text,
  ADD COLUMN IF NOT EXISTS start_date         date,
  ADD COLUMN IF NOT EXISTS deadline           date,
  ADD COLUMN IF NOT EXISTS publish_state      text NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS published_at       timestamptz;

-- Backfill: existing rows stay published, get a slug.
UPDATE public.job_listings
SET published_at = COALESCE(published_at, created_at, now()),
    slug = COALESCE(slug,
      trim(both '-' from regexp_replace(lower(job_title || ' ' || COALESCE(country, '')), '[^a-z0-9]+', '-', 'g'))
      || '-' || left(id::text, 6))
WHERE slug IS NULL;

-- From now on new rows start as drafts.
ALTER TABLE public.job_listings ALTER COLUMN publish_state SET DEFAULT 'draft';

CREATE UNIQUE INDEX IF NOT EXISTS job_listings_slug_key ON public.job_listings (slug);
CREATE INDEX IF NOT EXISTS job_listings_publish_idx ON public.job_listings (publish_state, status);

-- Staff-only compliance record. Kept out of job_listings so it is never exposed by the public API.
CREATE TABLE IF NOT EXISTS public.job_listing_internal (
  job_listing_id       uuid PRIMARY KEY REFERENCES public.job_listings(id) ON DELETE CASCADE,
  demand_letter_ref    text,
  compliance_confirmed boolean NOT NULL DEFAULT false,
  confirmed_by         uuid REFERENCES auth.users(id),
  confirmed_at         timestamptz,
  employer_contact     text,
  internal_notes       text,
  updated_at           timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.job_listing_internal ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins manage job_listing_internal" ON public.job_listing_internal;
CREATE POLICY "admins manage job_listing_internal" ON public.job_listing_internal
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- A listing can only move to 'published' once staff have confirmed compliance.
CREATE OR REPLACE FUNCTION public.enforce_publish_checklist()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.publish_state = 'published'
     AND OLD.publish_state IS DISTINCT FROM 'published'
     AND NOT EXISTS (
       SELECT 1 FROM public.job_listing_internal i
       WHERE i.job_listing_id = NEW.id AND i.compliance_confirmed
     ) THEN
    RAISE EXCEPTION 'Cannot publish: compliance sign-off missing for this listing';
  END IF;
  IF NEW.publish_state = 'published' AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS job_listings_publish_checklist ON public.job_listings;
CREATE TRIGGER job_listings_publish_checklist
  BEFORE UPDATE ON public.job_listings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_publish_checklist();

-- Which listing a candidate applied to. Deliberately NOT job_listing_id: the existing trigger
-- on_candidate_job_assigned decrements remaining_vacancies when job_listing_id is set (a placement),
-- and an application is not a placement.
ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS applied_listing_id uuid REFERENCES public.job_listings(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS job_applications_applied_listing_idx ON public.job_applications (applied_listing_id);
