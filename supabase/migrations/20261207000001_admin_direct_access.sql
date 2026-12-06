-- Lets signed-in admins read and update CEE leads directly, so the admin inbox still works when the
-- admin-actions edge function is unavailable. Public visitors still cannot read leads (INSERT stays as is).
DROP POLICY IF EXISTS "Admins can read intent leads" ON public.intent_leads;
CREATE POLICY "Admins can read intent leads" ON public.intent_leads
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update intent leads" ON public.intent_leads;
CREATE POLICY "Admins can update intent leads" ON public.intent_leads
  FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
