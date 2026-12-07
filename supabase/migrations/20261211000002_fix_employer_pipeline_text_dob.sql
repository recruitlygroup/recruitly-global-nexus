-- On the live DB job_applications.date_of_birth is TEXT, so age(date_of_birth) failed and the employer
-- candidates view errored as soon as a candidate was shortlisted. Only compute an age from a clean ISO date.
CREATE OR REPLACE FUNCTION public.employer_portal_pipeline(p_opp uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE lid uuid; counts jsonb; cands jsonb;
BEGIN
  SELECT listing_id INTO lid FROM public.employer_opportunities WHERE id = p_opp AND owner_id = auth.uid();
  IF lid IS NULL THEN RETURN NULL; END IF;
  SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) INTO counts
  FROM (SELECT coalesce(status,'pending') AS status, count(*) AS n FROM public.job_applications WHERE applied_listing_id = lid GROUP BY 1) s;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'name', a.full_name,
      'age', CASE WHEN a.date_of_birth::text ~ '^\d{4}-\d{2}-\d{2}' THEN date_part('year', age(left(a.date_of_birth::text, 10)::date))::int ELSE NULL END,
      'nationality', a.nationality, 'location', a.current_location, 'trade', a.trade,
      'stage', a.status, 'decision', a.employer_decision, 'note', a.employer_note) ORDER BY a.created_at), '[]'::jsonb)
  INTO cands FROM public.job_applications a WHERE a.applied_listing_id = lid AND a.status IN ('shortlisted','selected');
  RETURN jsonb_build_object('counts', counts, 'candidates', cands);
END $function$;
