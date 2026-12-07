-- Rate limit for the public application tracker.
-- The tracker is open to anyone: a code plus 4 digits. 4 digits is only 10,000 guesses, so
-- throttle failed lookups per tracking code and per caller IP.
--   * 5 failed attempts on one code in 15 minutes  -> that code is locked for the rest of the window
--   * 20 failed attempts from one IP in 15 minutes -> that IP is locked for the rest of the window
-- A locked lookup returns {"locked": true} and never touches the applications table.

create table if not exists public.track_attempts (
  id bigserial primary key,
  code text not null,
  ip text,
  at timestamptz not null default now()
);
create index if not exists track_attempts_code_at on public.track_attempts (code, at desc);
create index if not exists track_attempts_ip_at on public.track_attempts (ip, at desc);
alter table public.track_attempts enable row level security;  -- no policies: only the function (security definer) touches it

create or replace function public.track_application(p_code text, p_last4 text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  a public.job_applications; hist jsonb;
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_hdr json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := nullif(btrim(split_part(coalesce(v_hdr->>'cf-connecting-ip', v_hdr->>'x-forwarded-for', ''), ',', 1)), '');
begin
  if (select count(*) from public.track_attempts where code = v_code and at > now() - interval '15 minutes') >= 5
     or (v_ip is not null and (select count(*) from public.track_attempts where ip = v_ip and at > now() - interval '15 minutes') >= 20) then
    return jsonb_build_object('locked', true);
  end if;

  select * into a from public.job_applications
  where tracking_code = v_code
    and length(btrim(p_last4)) = 4
    and (right(regexp_replace(coalesce(whatsapp_number, ''), '\D', '', 'g'), 4) = btrim(p_last4)
      or right(regexp_replace(coalesce(telegram_number, ''), '\D', '', 'g'), 4) = btrim(p_last4));
  if not found then
    insert into public.track_attempts (code, ip) values (v_code, v_ip);
    delete from public.track_attempts where at < now() - interval '1 day';
    perform pg_sleep(0.6);
    return null;
  end if;

  delete from public.track_attempts where code = v_code;
  select coalesce(jsonb_agg(jsonb_build_object('stage', to_status, 'at', changed_at) order by changed_at), '[]'::jsonb)
    into hist from public.application_stage_log where application_id = a.id;
  return jsonb_build_object(
    'position', a.position_applied, 'country', a.country_applied, 'stage', a.status,
    'applied_at', a.created_at, 'updated_at', a.updated_at, 'history', hist);
end $$;
grant execute on function public.track_application(text, text) to anon, authenticated;
