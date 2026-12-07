-- Employer portal follow-ups: (1) emails to employers when staff decide, (2) candidates visible to the owning employer.
-- Run after 20261208000001_employer_portal.sql.

-- 1. Employer emails ride the same outbox. Rows with to_email are sent individually; rows without it stay in the staff digest.
ALTER TABLE public.staff_alerts ADD COLUMN IF NOT EXISTS to_email text;

CREATE OR REPLACE FUNCTION public.notify_employer_opportunity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE em text; t text; b text;
BEGIN
  IF NEW.status IS NOT DISTINCT FROM OLD.status THEN RETURN NEW; END IF;
  IF NEW.status NOT IN ('live','changes_requested','rejected') THEN RETURN NEW; END IF;
  SELECT email INTO em FROM auth.users WHERE id = NEW.owner_id;
  IF em IS NULL THEN RETURN NEW; END IF;
  t := CASE NEW.status WHEN 'live' THEN 'Your opportunity is live: ' WHEN 'changes_requested' THEN 'Changes needed: ' ELSE 'Opportunity not accepted: ' END || left(coalesce(NEW.job_title,'Untitled'), 80);
  b := CASE NEW.status WHEN 'live' THEN 'Your opportunity has been approved and is now visible to candidates. We will share shortlists with you in the portal.'
        ELSE coalesce(NEW.review_note, '') END;
  BEGIN
    INSERT INTO public.staff_alerts (kind, title, body, link, to_email) VALUES ('employer_notice', t, b, '/employer/portal/' || NEW.id::text, em);
  EXCEPTION WHEN OTHERS THEN NULL; END;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS employer_opps_notify ON public.employer_opportunities;
CREATE TRIGGER employer_opps_notify AFTER UPDATE ON public.employer_opportunities FOR EACH ROW EXECUTE FUNCTION public.notify_employer_opportunity();

CREATE OR REPLACE FUNCTION public.notify_employer_account() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE em text;
BEGIN
  IF NEW.status = 'approved' AND OLD.status IS DISTINCT FROM 'approved' THEN
    SELECT email INTO em FROM auth.users WHERE id = NEW.user_id;
    IF em IS NOT NULL THEN
      BEGIN
        INSERT INTO public.staff_alerts (kind, title, body, link, to_email)
        VALUES ('employer_notice', 'Your Recruitly Group account is approved', 'You can now submit opportunities for review from the employer portal.', '/employer/portal', em);
      EXCEPTION WHEN OTHERS THEN NULL; END;
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS employer_accounts_notify ON public.employer_accounts;
CREATE TRIGGER employer_accounts_notify AFTER UPDATE ON public.employer_accounts FOR EACH ROW EXECUTE FUNCTION public.notify_employer_account();

-- 2. Candidates for the employer's own live opportunity. Counts for every stage; named profiles only for shortlisted / selected
-- candidates (same limited fields as the private shortlist link: no passport, phone, exact birth date, documents).
CREATE OR REPLACE FUNCTION public.employer_portal_pipeline(p_opp uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lid uuid; counts jsonb; cands jsonb;
BEGIN
  SELECT listing_id INTO lid FROM public.employer_opportunities WHERE id = p_opp AND owner_id = auth.uid();
  IF lid IS NULL THEN RETURN NULL; END IF;
  SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) INTO counts
  FROM (SELECT coalesce(status,'pending') AS status, count(*) AS n FROM public.job_applications WHERE applied_listing_id = lid GROUP BY 1) s;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'name', a.full_name,
      'age', CASE WHEN a.date_of_birth IS NULL THEN NULL ELSE date_part('year', age(a.date_of_birth))::int END,
      'nationality', a.nationality, 'location', a.current_location, 'trade', a.trade,
      'stage', a.status, 'decision', a.employer_decision, 'note', a.employer_note) ORDER BY a.created_at), '[]'::jsonb)
  INTO cands FROM public.job_applications a WHERE a.applied_listing_id = lid AND a.status IN ('shortlisted','selected');
  RETURN jsonb_build_object('counts', counts, 'candidates', cands);
END $$;

CREATE OR REPLACE FUNCTION public.employer_portal_decide(p_opp uuid, p_application uuid, p_decision text, p_note text DEFAULT NULL) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lid uuid; n int;
BEGIN
  IF p_decision NOT IN ('interested','interview','pass') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  SELECT listing_id INTO lid FROM public.employer_opportunities WHERE id = p_opp AND owner_id = auth.uid();
  IF lid IS NULL THEN RETURN false; END IF;
  UPDATE public.job_applications SET employer_decision = p_decision, employer_note = nullif(left(btrim(coalesce(p_note,'')), 500), ''), employer_decided_at = now()
  WHERE id = p_application AND applied_listing_id = lid AND status IN ('shortlisted','selected');
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;
REVOKE ALL ON FUNCTION public.employer_portal_pipeline(uuid), public.employer_portal_decide(uuid, uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.employer_portal_pipeline(uuid), public.employer_portal_decide(uuid, uuid, text, text) TO authenticated;
