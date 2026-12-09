-- Browser writes that were silently blocked by RLS (no INSERT/UPDATE policy existed).
-- 1) Signed-in students can save their own WiseScore and visa-prediction results.
-- 2) Admins can manage content tables from the admin panel (previously only reads were allowed).

create policy "Users can save own assessment results" on public.wisescore_results
  for insert to authenticated with check (user_id = auth.uid());
create policy "Users can save own visa predictions" on public.visa_predictions
  for insert to authenticated with check (user_id = auth.uid());

create policy "Admins manage candidates" on public.candidates
  for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admins manage job listings" on public.job_listings
  for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admins manage universities" on public.universities
  for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admins manage university programs" on public.university_programs
  for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admins manage broadcast messages" on public.broadcast_messages
  for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admins create notifications" on public.notifications
  for insert to authenticated with check (public.is_admin(auth.uid()));
