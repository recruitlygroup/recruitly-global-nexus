-- Employer shortlist links: a tokenised, read-mostly view of the shortlisted candidates for ONE vacancy,
-- with a three-way response (interested / interview / pass). No employer accounts needed.
-- Tokens are random 64-hex strings, stored only as SHA-256 hashes, expire, and can be revoked.

CREATE TABLE IF NOT EXISTS public.employer_access_links (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_listing_id uuid NOT NULL REFERENCES public.job_listings(id) ON DELETE CASCADE,
  token_hash     text NOT NULL UNIQUE,
  label          text,
  created_by     uuid,
  created_at     timestamptz NOT NULL DEFAULT now(),
  expires_at     timestamptz NOT NULL DEFAULT now() + interval '60 days',
  revoked_at     timestamptz,
  last_used_at   timestamptz
);
ALTER TABLE public.employer_access_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admins manage employer links" ON public.employer_access_links;
CREATE POLICY "admins manage employer links" ON public.employer_access_links
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS employer_decision   text,          -- interested | interview | pass
  ADD COLUMN IF NOT EXISTS employer_note       text,
  ADD COLUMN IF NOT EXISTS employer_decided_at timestamptz;

-- Staff: create a link. Returns the plain token once; only its hash is stored.
CREATE OR REPLACE FUNCTION public.create_employer_link(p_listing uuid, p_label text DEFAULT NULL, p_days int DEFAULT 60)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE tok text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not allowed'; END IF;
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  INSERT INTO public.employer_access_links (job_listing_id, token_hash, label, created_by, expires_at)
  VALUES (p_listing, encode(sha256(convert_to(tok, 'utf8')), 'hex'), p_label, auth.uid(), now() + make_interval(days => greatest(1, least(p_days, 180))));
  RETURN tok;
END $$;
REVOKE ALL ON FUNCTION public.create_employer_link(uuid, text, int) FROM public;
GRANT EXECUTE ON FUNCTION public.create_employer_link(uuid, text, int) TO authenticated;

-- Resolves a valid token to its listing id (internal helper, not exposed).
CREATE OR REPLACE FUNCTION public._employer_link_listing(p_token text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lid uuid;
BEGIN
  UPDATE public.employer_access_links SET last_used_at = now()
  WHERE token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'utf8')), 'hex')
    AND revoked_at IS NULL AND expires_at > now()
  RETURNING job_listing_id INTO lid;
  IF lid IS NULL THEN PERFORM pg_sleep(0.6); END IF;
  RETURN lid;
END $$;
REVOKE ALL ON FUNCTION public._employer_link_listing(text) FROM public;

-- Employer view: limited fields only (no passport, phone, exact birth date, documents, tracking code).
CREATE OR REPLACE FUNCTION public.employer_shortlist(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lid uuid; j public.job_listings; cands jsonb;
BEGIN
  lid := public._employer_link_listing(p_token);
  IF lid IS NULL THEN RETURN NULL; END IF;
  SELECT * INTO j FROM public.job_listings WHERE id = lid;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'name', a.full_name,
      'age', CASE WHEN a.date_of_birth IS NULL THEN NULL ELSE date_part('year', age(a.date_of_birth))::int END,
      'nationality', a.nationality, 'location', a.current_location, 'trade', a.trade, 'position', a.position_applied,
      'stage', a.status, 'decision', a.employer_decision, 'note', a.employer_note
    ) ORDER BY a.created_at), '[]'::jsonb)
  INTO cands FROM public.job_applications a
  WHERE a.applied_listing_id = lid AND a.status IN ('shortlisted', 'selected');
  RETURN jsonb_build_object('job', jsonb_build_object('title', j.job_title, 'country', j.country, 'employer', j.employer_name, 'openings', j.vacancies), 'candidates', cands);
END $$;
REVOKE ALL ON FUNCTION public.employer_shortlist(text) FROM public;
GRANT EXECUTE ON FUNCTION public.employer_shortlist(text) TO anon, authenticated;

-- Employer response on one shortlisted candidate of that vacancy.
CREATE OR REPLACE FUNCTION public.employer_decide(p_token text, p_application uuid, p_decision text, p_note text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lid uuid; n int;
BEGIN
  IF p_decision NOT IN ('interested', 'interview', 'pass') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  lid := public._employer_link_listing(p_token);
  IF lid IS NULL THEN RETURN false; END IF;
  UPDATE public.job_applications
  SET employer_decision = p_decision, employer_note = nullif(left(btrim(coalesce(p_note, '')), 500), ''), employer_decided_at = now()
  WHERE id = p_application AND applied_listing_id = lid AND status IN ('shortlisted', 'selected');
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;
REVOKE ALL ON FUNCTION public.employer_decide(text, uuid, text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.employer_decide(text, uuid, text, text) TO anon, authenticated;
