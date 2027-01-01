-- Admin-only: which leads have been followed up, and one working file per student.
create table public.lead_followups (
  source text not null check (source in ('wisescore','intent','consultation','b2b','hiring')),
  lead_id uuid not null,
  outcome text not null default 'contacted' check (outcome in ('contacted','not_needed')),
  done_by uuid default auth.uid(),
  done_at timestamptz not null default now(),
  primary key (source, lead_id)
);

create table public.student_files (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(btrim(full_name)) between 1 and 120),
  whatsapp text,
  country text not null,
  university text,
  intake text,
  deadline date,
  documents jsonb not null default '{}'::jsonb,
  visa_status text not null default 'preparing' check (visa_status in ('preparing','applied','approved','refused','withdrawn')),
  decision_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.lead_followups enable row level security;
alter table public.student_files enable row level security;
revoke all on public.lead_followups, public.student_files from anon;
grant select, insert, update, delete on public.lead_followups, public.student_files to authenticated;

create policy "admins manage follow-ups" on public.lead_followups for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "admins manage student files" on public.student_files for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- The follow-up list reads these two; until now only the edge function could.
create policy "admins read wisescore leads" on public.wise_score_leads for select to authenticated using (public.is_admin(auth.uid()));
create policy "admins read consultations" on public.consultation_requests for select to authenticated using (public.is_admin(auth.uid()));
