-- Already applied to the live project (as "fix_handle_new_user_role"); kept here so the repo matches.
-- New sign-ups were failing: the trigger inserted a text value into the user_role enum column (42804).
-- It also trusted raw_user_meta_data->>'role', which the browser controls, so someone could sign up with role=admin.
-- Only the low-privilege roles below can be requested at sign-up; anything else becomes 'student'. Recruiter/admin roles are granted by staff.
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  requested text := lower(coalesce(NEW.raw_user_meta_data ->> 'role', 'student'));
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, (CASE WHEN requested IN ('student', 'candidate') THEN requested ELSE 'student' END)::public.user_role)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$function$;
