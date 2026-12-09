-- Job applications: the website could not insert (no INSERT policy for visitors) and admins had no read policy.
-- Applications now go through the submit-job-application edge function (service role); the table stays closed to
-- direct anonymous inserts. Admins get read/update access so the admin Applications tab works.
DROP POLICY IF EXISTS "Admins can read job applications" ON public.job_applications;
CREATE POLICY "Admins can read job applications" ON public.job_applications
  FOR SELECT TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update job applications" ON public.job_applications;
CREATE POLICY "Admins can update job applications" ON public.job_applications
  FOR UPDATE TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));
