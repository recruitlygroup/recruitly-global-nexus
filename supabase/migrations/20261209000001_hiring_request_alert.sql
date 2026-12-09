-- Staff alert when a hiring request arrives from the website's employer form.
-- Before this, employer_hiring_requests rows were only visible by opening the admin tab.
CREATE OR REPLACE FUNCTION public.alert_hiring_request() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  BEGIN
    INSERT INTO public.staff_alerts (kind, title, body, link)
    VALUES (
      'hiring_request',
      'New hiring request: ' || left(coalesce(NEW.company_name, NEW.email), 80),
      left(coalesce(NEW.quantity::text || ' x ', '') || NEW.role || ' · ' || coalesce(NEW.target_country, 'country not set'), 200),
      '/admin-recruitly-secure?tab=hiring'
    );
  EXCEPTION WHEN OTHERS THEN NULL; END;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS employer_hiring_requests_alert ON public.employer_hiring_requests;
CREATE TRIGGER employer_hiring_requests_alert AFTER INSERT ON public.employer_hiring_requests
  FOR EACH ROW EXECUTE FUNCTION public.alert_hiring_request();
