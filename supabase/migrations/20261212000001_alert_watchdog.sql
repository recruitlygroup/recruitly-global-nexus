-- Watchdog: if alert emails are stuck (failed 5 times, or waiting more than 30 minutes), queue ONE
-- "system_failure" alert for the admin (at most one per 24 hours). Runs hourly via pg_cron.
create or replace function public.watch_alert_pipeline()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_failed int;
  v_waiting int;
begin
  select count(*) into v_failed from staff_alerts
    where sent_at is null and attempts >= 5 and kind <> 'system_failure';
  select count(*) into v_waiting from staff_alerts
    where sent_at is null and attempts < 5 and created_at < now() - interval '30 minutes';

  if (v_failed > 0 or v_waiting > 0)
     and not exists (select 1 from staff_alerts where kind = 'system_failure' and created_at > now() - interval '24 hours') then
    insert into staff_alerts (kind, title, body)
    values ('system_failure',
            'Email alerts are not being delivered',
            v_failed || ' alert email(s) failed 5 times and were given up on; ' || v_waiting ||
            ' more have been waiting over 30 minutes. Check the Resend dashboard (domain, API key, bounces) and the send-staff-alerts function logs.');
  end if;
end $$;

revoke all on function public.watch_alert_pipeline() from public, anon, authenticated;

select cron.schedule('watch-alert-pipeline', '7 * * * *', $$select public.watch_alert_pipeline()$$);
