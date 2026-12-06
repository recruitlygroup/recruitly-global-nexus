CREATE OR REPLACE FUNCTION public.handle_candidate_job_assigned()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- On INSERT with a job_listing_id
  IF TG_OP = 'INSERT' AND NEW.job_listing_id IS NOT NULL THEN
    UPDATE public.job_listings
    SET remaining_vacancies = GREATEST(remaining_vacancies - 1, 0)
    WHERE id = NEW.job_listing_id;

  -- On UPDATE where job_listing_id changes
  ELSIF TG_OP = 'UPDATE' THEN
    -- Restore old job's count if candidate moved away
    IF OLD.job_listing_id IS NOT NULL AND OLD.job_listing_id IS DISTINCT FROM NEW.job_listing_id THEN
      UPDATE public.job_listings
      SET remaining_vacancies = LEAST(remaining_vacancies + 1, total_vacancies)
      WHERE id = OLD.job_listing_id;
    END IF;
    -- Decrement new job if assigned
    IF NEW.job_listing_id IS NOT NULL AND NEW.job_listing_id IS DISTINCT FROM OLD.job_listing_id THEN
      UPDATE public.job_listings
      SET remaining_vacancies = GREATEST(remaining_vacancies - 1, 0)
      WHERE id = NEW.job_listing_id;
    END IF;

  -- On DELETE, restore the count
  ELSIF TG_OP = 'DELETE' AND OLD.job_listing_id IS NOT NULL THEN
    UPDATE public.job_listings
    SET remaining_vacancies = LEAST(remaining_vacancies + 1, total_vacancies)
    WHERE id = OLD.job_listing_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS on_candidate_job_assigned ON public.job_applications;
CREATE TRIGGER on_candidate_job_assigned
  AFTER INSERT OR UPDATE OF job_listing_id OR DELETE
  ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_candidate_job_assigned();
