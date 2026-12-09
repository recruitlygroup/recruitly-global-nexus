-- Lets the opportunity-review edge function (service role only) apply a staff decision made from the emailed review link.
-- It re-uses the existing admin_approve_opportunity / admin_review_opportunity functions so the rules (demand-letter
-- reference required, note required) stay in one place. The decision is recorded against the first admin account.
CREATE OR REPLACE FUNCTION public.review_opportunity_via_link(p_id uuid, p_decision text, p_ref text, p_note text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE st text; adm uuid;
BEGIN
  SELECT status INTO st FROM public.employer_opportunities WHERE id = p_id;
  IF st IS DISTINCT FROM 'in_review' THEN
    RAISE EXCEPTION 'This opportunity is no longer waiting for review (%).', coalesce(st, 'not found');
  END IF;
  SELECT user_id INTO adm FROM public.user_roles WHERE role = 'admin' ORDER BY created_at LIMIT 1;
  IF adm IS NULL THEN RAISE EXCEPTION 'No admin account found'; END IF;
  PERFORM set_config('request.jwt.claim.sub', adm::text, true);
  IF p_decision = 'approve' THEN
    PERFORM public.admin_approve_opportunity(p_id, p_ref);
  ELSIF p_decision IN ('changes_requested', 'rejected') THEN
    PERFORM public.admin_review_opportunity(p_id, p_decision, p_note);
  ELSE
    RAISE EXCEPTION 'bad decision';
  END IF;
  RETURN 'ok';
END $$;
REVOKE ALL ON FUNCTION public.review_opportunity_via_link(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_opportunity_via_link(uuid, text, text, text) TO service_role;
