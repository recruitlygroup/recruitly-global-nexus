-- Practice entries for the Korean embassy verification "token" registration, plus self-reported selections.
-- Passport numbers and dates of birth are checked in the browser and are never stored.
create table public.token_practice (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('practice','selected')),
  full_name text not null check (length(btrim(full_name)) between 2 and 120),
  email text not null check (length(email) between 6 and 200 and email like '%_@_%.__%'),
  phone text check (length(phone) <= 30),
  consent boolean not null check (consent),
  mistakes text[] not null default '{}' check (cardinality(mistakes) <= 40 and length(array_to_string(mistakes, ',')) <= 1000),
  emailed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.token_practice enable row level security;
revoke all on public.token_practice from anon, authenticated;
grant insert on public.token_practice to anon;
grant select, insert, update, delete on public.token_practice to authenticated;
create policy "anyone can add own entry" on public.token_practice for insert to anon, authenticated with check (consent and emailed_at is null);
create policy "admins manage token practice" on public.token_practice for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
