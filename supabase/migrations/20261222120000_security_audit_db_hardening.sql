-- Security audit 2026-12-22: database hardening.

-- 1. universal_profiles held email, phone and full name and was readable by anyone (anon) because of a USING (true) policy.
--    The only code that touches it is the submit-consultation edge function, which uses the service role and bypasses RLS.
DROP POLICY IF EXISTS "Public can read universal profiles" ON public.universal_profiles;

DROP POLICY IF EXISTS "Owner can read own universal profile" ON public.universal_profiles;
CREATE POLICY "Owner can read own universal profile"
  ON public.universal_profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can read universal profiles" ON public.universal_profiles;
CREATE POLICY "Admins can read universal profiles"
  ON public.universal_profiles FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

-- 2. Trigger functions are never meant to be called through /rest/v1/rpc. Take EXECUTE away from the API roles.
--    (A trigger does not check the caller's EXECUTE right when it fires, so triggers keep working.)
DO $$
DECLARE f record;
BEGIN
  FOR f IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace
      AND p.prorettype IN ('trigger'::regtype, 'event_trigger'::regtype)
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', f.sig);
  END LOOP;
END $$;

-- 3. Internal helper used only inside other SECURITY DEFINER functions.
REVOKE ALL ON FUNCTION public._employer_link_listing(text) FROM PUBLIC, anon, authenticated;

-- 4. Admin-only function: it checks has_role() inside, but anonymous callers should not even reach it.
REVOKE ALL ON FUNCTION public.create_employer_link(uuid, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_employer_link(uuid, text, integer) TO authenticated;

-- 5. Pin the search path of the one SECURITY DEFINER function that did not have one.
ALTER FUNCTION public.auto_confirm_new_users() SET search_path = public;
