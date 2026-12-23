-- Candidate video showcase (/employers/candidate-videos). One row per candidate video.
-- Privacy by design: only a first name, a candidate code, trade, years of experience and a YouTube id are stored here.
-- No surname, phone, email or date of birth. A row can be published only after written consent is recorded.
CREATE TABLE IF NOT EXISTS public.candidate_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_code text NOT NULL UNIQUE CHECK (candidate_code ~ '^[A-Z0-9-]{3,24}$'),
  first_name text NOT NULL CHECK (char_length(first_name) BETWEEN 1 AND 40),
  trade text NOT NULL CHECK (trade ~ '^[a-z0-9-]{2,40}$'),
  specialties text[] NOT NULL DEFAULT '{}',
  experience_years integer NOT NULL DEFAULT 0 CHECK (experience_years BETWEEN 0 AND 60),
  availability text NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'placed')),
  youtube_id text NOT NULL CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  published boolean NOT NULL DEFAULT false,
  consent_recorded_at timestamptz,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT candidate_videos_consent_before_publish CHECK (NOT published OR consent_recorded_at IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS candidate_videos_listing_idx ON public.candidate_videos (trade, availability, sort_order, created_at DESC) WHERE published;
CREATE INDEX IF NOT EXISTS candidate_videos_specialties_idx ON public.candidate_videos USING gin (specialties);

CREATE OR REPLACE FUNCTION public.candidate_videos_touch() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.candidate_videos_touch() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS candidate_videos_touch ON public.candidate_videos;
CREATE TRIGGER candidate_videos_touch BEFORE UPDATE ON public.candidate_videos FOR EACH ROW EXECUTE FUNCTION public.candidate_videos_touch();

ALTER TABLE public.candidate_videos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read published candidate videos" ON public.candidate_videos;
CREATE POLICY "Public can read published candidate videos" ON public.candidate_videos FOR SELECT TO anon, authenticated USING (published);
DROP POLICY IF EXISTS "Admins manage candidate videos" ON public.candidate_videos;
CREATE POLICY "Admins manage candidate videos" ON public.candidate_videos FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
GRANT SELECT ON public.candidate_videos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.candidate_videos TO authenticated;

-- Counts per trade for the hub page. SECURITY INVOKER, so it only ever sees published rows.
CREATE OR REPLACE FUNCTION public.candidate_video_counts()
RETURNS TABLE (trade text, total bigint, available bigint)
LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT v.trade, count(*), count(*) FILTER (WHERE v.availability = 'available') FROM public.candidate_videos v WHERE v.published GROUP BY v.trade
$$;
GRANT EXECUTE ON FUNCTION public.candidate_video_counts() TO anon, authenticated;
