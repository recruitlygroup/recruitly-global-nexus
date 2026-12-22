-- Security audit 2026-12-22: this migration originally set the admin password to a literal string committed to git.
-- It has already been applied and that password has since been changed, so the statement is removed.
-- Never put a password in a migration. Set or reset it with Supabase Auth (Dashboard > Authentication > Users, or the "Forgot password" email).
SELECT 1;
