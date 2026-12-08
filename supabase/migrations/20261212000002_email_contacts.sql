-- Email marketing contacts. A row is created when a lead ticks "Email me updates"; it only becomes
-- sendable once the person clicks the confirmation link (double opt-in). Synced to Brevo by brevo-sync.
create table if not exists public.email_contacts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,               -- always stored lower-case
  full_name text,
  list_name text not null,                  -- Brevo list, e.g. 'CEE - MBBS'
  attributes jsonb not null default '{}'::jsonb,
  source text not null,                     -- 'cee-predictor' | 'wisescore'
  consent_text text,
  consent_at timestamptz not null default now(),
  confirm_token text,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  converted_at timestamptz,                 -- set when the lead converts: emails stop
  brevo_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.email_contacts enable row level security;
-- No public access. Only admins may read/update; edge functions use the service role.
create policy "admins read email_contacts" on public.email_contacts for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admins update email_contacts" on public.email_contacts for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create index if not exists email_contacts_sync_idx on public.email_contacts (confirmed_at) where unsubscribed_at is null and converted_at is null;
