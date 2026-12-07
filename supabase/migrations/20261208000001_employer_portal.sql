-- Employer / hiring-agency portal.
-- Employers create opportunities in their own table (never visible to the public). Staff review, edit and approve;
-- approving creates the public job_listings row. Run after migrations 20261206000001..4.

CREATE TABLE IF NOT EXISTS public.employer_accounts (
  user_id      uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text NOT NULL,
  account_type text NOT NULL DEFAULT 'employer' CHECK (account_type IN ('employer','agency')),
  country      text,
  contact_name text,
  phone        text,
  website      text,
  status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','suspended')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  reviewed_at  timestamptz
);
ALTER TABLE public.employer_accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own account read" ON public.employer_accounts;
CREATE POLICY "own account read" ON public.employer_accounts FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));
DROP POLICY IF EXISTS "own account create" ON public.employer_accounts;
CREATE POLICY "own account create" ON public.employer_accounts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'pending');
DROP POLICY IF EXISTS "own account edit" ON public.employer_accounts;
CREATE POLICY "own account edit" ON public.employer_accounts FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid())) WITH CHECK (user_id = auth.uid() OR public.is_admin(auth.uid()));

-- Only staff may change status.
CREATE OR REPLACE FUNCTION public.guard_employer_account() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    IF NEW.status IS DISTINCT FROM OLD.status OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN RAISE EXCEPTION 'Only staff can change account status'; END IF;
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN NEW.reviewed_at := now(); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS employer_accounts_guard ON public.employer_accounts;
CREATE TRIGGER employer_accounts_guard BEFORE UPDATE ON public.employer_accounts FOR EACH ROW EXECUTE FUNCTION public.guard_employer_account();

CREATE OR REPLACE FUNCTION public.alert_employer_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  BEGIN
    INSERT INTO public.staff_alerts (kind, title, body, link)
    VALUES ('employer_signup', 'New ' || NEW.account_type || ' account: ' || left(NEW.company_name, 80), left(coalesce(NEW.country,'') || ' · ' || coalesce(NEW.contact_name,''), 200), '/admin-recruitly-secure?tab=employer-requests');
  EXCEPTION WHEN OTHERS THEN NULL; END;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS employer_accounts_alert ON public.employer_accounts;
CREATE TRIGGER employer_accounts_alert AFTER INSERT ON public.employer_accounts FOR EACH ROW EXECUTE FUNCTION public.alert_employer_signup();

CREATE TABLE IF NOT EXISTS public.employer_opportunities (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id        uuid NOT NULL REFERENCES public.employer_accounts(user_id) ON DELETE CASCADE,
  status          text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','in_review','changes_requested','live','rejected','archived')),
  review_note     text,
  submitted_at    timestamptz,
  reviewed_at     timestamptz,
  reviewed_by     uuid,
  listing_id      uuid REFERENCES public.job_listings(id) ON DELETE SET NULL,
  -- content
  job_title text, country text, country_code text, category text, opportunity_type text,
  summary text, description text, responsibilities text,
  min_experience_years integer, skills text, languages jsonb NOT NULL DEFAULT '[]'::jsonb,
  contract_period text, working_hours text, accommodation text, food text, transport text,
  start_date date, deadline date, vacancies integer, gender text, nationality text,
  salary_min numeric, salary_max numeric, salary_currency text DEFAULT 'EUR', salary_display text,
  process_steps text, message_to_staff text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS employer_opps_owner_idx  ON public.employer_opportunities (owner_id, status);
CREATE INDEX IF NOT EXISTS employer_opps_status_idx ON public.employer_opportunities (status, submitted_at);

ALTER TABLE public.employer_opportunities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "owner reads own" ON public.employer_opportunities;
CREATE POLICY "owner reads own" ON public.employer_opportunities FOR SELECT TO authenticated USING (owner_id = auth.uid() OR public.is_admin(auth.uid()));
DROP POLICY IF EXISTS "owner creates draft" ON public.employer_opportunities;
CREATE POLICY "owner creates draft" ON public.employer_opportunities FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND status = 'draft');
DROP POLICY IF EXISTS "owner edits open" ON public.employer_opportunities;
CREATE POLICY "owner edits open" ON public.employer_opportunities FOR UPDATE TO authenticated
  USING ((owner_id = auth.uid() AND status IN ('draft','changes_requested')) OR public.is_admin(auth.uid()))
  WITH CHECK ((owner_id = auth.uid()) OR public.is_admin(auth.uid()));
DROP POLICY IF EXISTS "owner deletes draft" ON public.employer_opportunities;
CREATE POLICY "owner deletes draft" ON public.employer_opportunities FOR DELETE TO authenticated USING ((owner_id = auth.uid() AND status = 'draft') OR public.is_admin(auth.uid()));

-- Workflow fields change only through the RPCs below (they set app.opp_rpc) or by staff.
CREATE OR REPLACE FUNCTION public.guard_employer_opportunity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  IF TG_OP = 'INSERT' THEN RETURN NEW; END IF;
  IF NOT public.is_admin(auth.uid()) AND coalesce(current_setting('app.opp_rpc', true), '') <> '1' THEN
    IF NEW.status IS DISTINCT FROM OLD.status OR NEW.review_note IS DISTINCT FROM OLD.review_note OR NEW.listing_id IS DISTINCT FROM OLD.listing_id
       OR NEW.owner_id IS DISTINCT FROM OLD.owner_id OR NEW.reviewed_at IS DISTINCT FROM OLD.reviewed_at OR NEW.submitted_at IS DISTINCT FROM OLD.submitted_at THEN
      RAISE EXCEPTION 'Use Submit for review to change status';
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS employer_opps_guard ON public.employer_opportunities;
CREATE TRIGGER employer_opps_guard BEFORE INSERT OR UPDATE ON public.employer_opportunities FOR EACH ROW EXECUTE FUNCTION public.guard_employer_opportunity();

-- Employer: send for review.
CREATE OR REPLACE FUNCTION public.submit_opportunity(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.employer_opportunities; a public.employer_accounts; missing text[] := '{}';
BEGIN
  SELECT * INTO o FROM public.employer_opportunities WHERE id = p_id AND owner_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Opportunity not found'; END IF;
  IF o.status NOT IN ('draft','changes_requested') THEN RAISE EXCEPTION 'This opportunity is already %', o.status; END IF;
  SELECT * INTO a FROM public.employer_accounts WHERE user_id = auth.uid();
  IF a.status <> 'approved' THEN RAISE EXCEPTION 'Your account is awaiting approval. You can keep drafting; submitting opens once staff approve it.'; END IF;
  IF coalesce(trim(o.job_title),'') = '' THEN missing := missing || 'title'; END IF;
  IF coalesce(trim(o.country),'') = '' THEN missing := missing || 'country'; END IF;
  IF coalesce(trim(o.category),'') = '' THEN missing := missing || 'category'; END IF;
  IF coalesce(trim(o.summary),'') = '' THEN missing := missing || 'summary'; END IF;
  IF length(coalesce(trim(o.description),'')) < 40 THEN missing := missing || 'description (40+ characters)'; END IF;
  IF coalesce(o.vacancies,0) < 1 THEN missing := missing || 'number of openings'; END IF;
  IF coalesce(trim(o.salary_display),'') = '' AND o.salary_min IS NULL AND o.salary_max IS NULL THEN missing := missing || 'salary'; END IF;
  IF array_length(missing,1) IS NOT NULL THEN RAISE EXCEPTION 'Please complete: %', array_to_string(missing, ', '); END IF;
  PERFORM set_config('app.opp_rpc','1',true);
  UPDATE public.employer_opportunities SET status='in_review', submitted_at=now(), review_note=NULL WHERE id = p_id;
  BEGIN
    INSERT INTO public.staff_alerts (kind, title, body, link)
    VALUES ('opportunity_submitted', 'Opportunity for review: ' || left(o.job_title, 80), left(a.company_name || ' · ' || coalesce(o.country,''), 200), '/admin-recruitly-secure?tab=employer-requests');
  EXCEPTION WHEN OTHERS THEN NULL; END;
END $$;

-- Employer: close a live opportunity or withdraw one in review.
CREATE OR REPLACE FUNCTION public.archive_opportunity(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.employer_opportunities;
BEGIN
  SELECT * INTO o FROM public.employer_opportunities WHERE id = p_id AND owner_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Opportunity not found'; END IF;
  PERFORM set_config('app.opp_rpc','1',true);
  IF o.listing_id IS NOT NULL THEN UPDATE public.job_listings SET publish_state='archived', status='CLOSED' WHERE id = o.listing_id; END IF;
  UPDATE public.employer_opportunities SET status='archived' WHERE id = p_id;
END $$;

-- Staff: ask for changes or reject.
CREATE OR REPLACE FUNCTION public.admin_review_opportunity(p_id uuid, p_decision text, p_note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN RAISE EXCEPTION 'not allowed'; END IF;
  IF p_decision NOT IN ('changes_requested','rejected') THEN RAISE EXCEPTION 'bad decision'; END IF;
  IF coalesce(trim(p_note),'') = '' THEN RAISE EXCEPTION 'A note for the employer is required'; END IF;
  PERFORM set_config('app.opp_rpc','1',true);
  UPDATE public.employer_opportunities SET status=p_decision, review_note=left(p_note,2000), reviewed_at=now(), reviewed_by=auth.uid() WHERE id = p_id;
END $$;

-- Staff: approve. Creates (or updates) the public listing and records the compliance sign-off in one step.
CREATE OR REPLACE FUNCTION public.admin_approve_opportunity(p_id uuid, p_demand_ref text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.employer_opportunities; a public.employer_accounts; lid uuid; sl text;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN RAISE EXCEPTION 'not allowed'; END IF;
  SELECT * INTO o FROM public.employer_opportunities WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Opportunity not found'; END IF;
  -- First approval needs a reference; re-saving an already approved listing keeps the one on file.
  IF coalesce(trim(p_demand_ref),'') = '' AND NOT EXISTS (SELECT 1 FROM public.job_listing_internal WHERE job_listing_id = o.listing_id AND compliance_confirmed) THEN
    RAISE EXCEPTION 'Enter the demand letter / authorisation reference'; END IF;
  SELECT * INTO a FROM public.employer_accounts WHERE user_id = o.owner_id;
  lid := coalesce(o.listing_id, gen_random_uuid());
  sl := trim(both '-' from regexp_replace(lower(coalesce(o.job_title,'') || ' ' || coalesce(o.country,'')), '[^a-z0-9]+', '-', 'g'));
  sl := left(sl, 70) || '-' || left(lid::text, 6);
  IF o.listing_id IS NULL THEN
    INSERT INTO public.job_listings (id, job_title, country, country_code, category, vacancies, total_vacancies, remaining_vacancies, status, demand_level, publish_state, slug)
    VALUES (lid, o.job_title, o.country, o.country_code, o.category, o.vacancies, o.vacancies, o.vacancies, 'OPEN', 'NORMAL', 'draft', sl);
  END IF;
  UPDATE public.job_listings SET
    job_title=o.job_title, country=o.country, country_code=o.country_code, category=o.category, opportunity_type=coalesce(nullif(o.opportunity_type,''),'worker'),
    employer_name=a.company_name, employer_country=a.country, source_country='Nepal', summary=o.summary, description=o.description,
    responsibilities=o.responsibilities, min_experience_years=o.min_experience_years, skills=o.skills, languages=o.languages,
    contract_period=o.contract_period, working_hours=o.working_hours, accommodation=o.accommodation, food=o.food, transport=o.transport,
    start_date=o.start_date, deadline=o.deadline, gender=o.gender, nationality=o.nationality,
    salary_min=o.salary_min, salary_max=o.salary_max, salary_currency=o.salary_currency, salary_display=o.salary_display,
    vacancies=o.vacancies, status='OPEN', last_updated=now()
  WHERE id = lid;
  INSERT INTO public.job_listing_internal (job_listing_id, demand_letter_ref, compliance_confirmed, confirmed_by, confirmed_at, employer_contact, internal_notes, updated_at)
  VALUES (lid, nullif(trim(p_demand_ref),''), true, auth.uid(), now(), coalesce(a.contact_name,'') || ' ' || coalesce(a.phone,''), 'Created from employer portal', now())
  ON CONFLICT (job_listing_id) DO UPDATE SET demand_letter_ref=coalesce(EXCLUDED.demand_letter_ref, public.job_listing_internal.demand_letter_ref), compliance_confirmed=true, confirmed_by=EXCLUDED.confirmed_by, confirmed_at=now();
  UPDATE public.job_listings SET publish_state='published' WHERE id = lid;
  PERFORM set_config('app.opp_rpc','1',true);
  UPDATE public.employer_opportunities SET status='live', listing_id=lid, review_note=NULL, reviewed_at=now(), reviewed_by=auth.uid() WHERE id = p_id;
  RETURN lid;
END $$;

REVOKE ALL ON FUNCTION public.submit_opportunity(uuid), public.archive_opportunity(uuid), public.admin_review_opportunity(uuid,text,text), public.admin_approve_opportunity(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_opportunity(uuid), public.archive_opportunity(uuid), public.admin_review_opportunity(uuid,text,text), public.admin_approve_opportunity(uuid,text) TO authenticated;
