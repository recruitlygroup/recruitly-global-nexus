-- Already applied to the live project (as "alert_scheduler"); kept here so the repo matches.
-- Scheduler secret lives in Vault; the send-staff-alerts function checks it via verify_alert_cron, so no edge-function env secret is needed.
CREATE EXTENSION IF NOT EXISTS pg_cron;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'alert_cron_secret') THEN
    PERFORM vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'alert_cron_secret', 'Shared secret for the staff-alert scheduler');
  END IF;
END $$;
CREATE OR REPLACE FUNCTION public.verify_alert_cron(p_secret text) RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = public, vault AS $$
  SELECT coalesce(p_secret, '') <> '' AND EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'alert_cron_secret' AND decrypted_secret = p_secret);
$$;
REVOKE ALL ON FUNCTION public.verify_alert_cron(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_alert_cron(text) TO service_role;
SELECT cron.unschedule('send-staff-alerts') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-staff-alerts');
SELECT cron.schedule('send-staff-alerts', '*/5 * * * *', $cron$
  SELECT net.http_post(
    url := 'https://hriopvgdvhtdjrrbtood.supabase.co/functions/v1/send-staff-alerts',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'alert_cron_secret')),
    body := '{}'::jsonb);
$cron$);
