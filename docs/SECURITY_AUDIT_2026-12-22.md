# Security audit, 22 Dec 2026

Scope: repository, git history, Supabase database (RLS, functions, storage), 20 edge functions, headers, dependencies.
No secrets are quoted here. Severity: Critical / High / Medium / Low.

## Fixed

| # | Severity | Finding | Fix |
|---|----------|---------|-----|
| 1 | **High** | `universal_profiles` (email, phone, full name) was readable by anyone without logging in (policy `USING (true)` for `anon`). | Policy removed. Owner can read own row; admins can read all. Only the `submit-consultation` function (service role) writes it. Verified: anonymous users now see 0 rows; public jobs and universities still visible. |
| 2 | **High** | Admin password written in plain text in a migration (two tracked copies) and in git history. | Verified it no longer works (password already changed). Plain text removed from the repo; `check:secrets` now blocks `crypt('...')` passwords. |
| 3 | **High** | `dompurify` (the XSS sanitiser for blog posts) and `react-router-dom`, `papaparse`, `postcss`, plus transitive packages had known vulnerabilities. | `npm audit fix` (non-breaking). |
| 4 | Medium | 25 database functions were callable by anonymous users through `/rest/v1/rpc` (trigger functions, an internal helper, an admin-only function). | `EXECUTE` revoked from `anon`/`authenticated` on all trigger functions and `_employer_link_listing`; `create_employer_link` now `authenticated` only (it also checks admin inside). Intended public functions (`track_application`, `employer_shortlist`, `employer_decide`, role helpers used by RLS) left as they are. |
| 5 | Medium | `email-subscription` emails any address you give it and had no per-IP limit (mail-bombing / sender-reputation risk). `submit-wisescore` had no limit. Other limiters are in memory and reset on cold start. | New durable limiter `rate_limit_hit()` (server-only). Live on `email-subscription` (8 / hour / IP). Added to `submit-wisescore` in the repo (see "Not deployed"). |
| 6 | Low | Admin blog preview rendered Markdown without sanitising. | DOMPurify added. |
| 7 | Low | `auto_confirm_new_users` had a mutable `search_path`. | Pinned. |
| 8 | Low | Headers: no `form-action`, no `upgrade-insecure-requests`; admin and login pages could be cached. | Added; `no-store` on admin, login and `/auth`. |
| 9 | Low | `.DS_Store`, 8 duplicate migration files in the repo root, weak `.gitignore`. | Removed; `.gitignore` extended. |
| 10 | Low | No guard against committing secrets again. | `npm run check:secrets` (private keys, API key formats, non-anon Supabase JWTs, non-`VITE_` values in `.env`, SQL passwords). |

## Checked and found sound
- Git history: no private keys, service-role keys or API keys ever committed. The only credential in history is the public Supabase anon key.
- All server secrets are read from Supabase function secrets (`Deno.env`), never from source.
- Passwords are hashed by Supabase Auth (bcrypt). No custom password storage.
- Sign-up cannot choose its own role (`handle_new_user_role` only allows student/candidate). Non-admins cannot change `role`, `status` or verification fields (`sanitize_user_role_update`).
- `admin-actions` and `blog-admin` verify the caller's JWT and admin role on the server. The `/admin-recruitly-secure` route is also guarded in the browser, but the server check is what protects the data.
- Every public table has RLS enabled. The remaining `USING (true)` policies are on genuinely public data (jobs, universities, rankings, broadcast messages).
- `brevo-sync`, `send-staff-alerts`, `opportunity-review` authenticate themselves (constant-time secret compare, signed token, or admin JWT).
- Storage: `resumes` is private (service role only); avatars are public but writable only inside the user's own folder.
- Blog HTML is sanitised with DOMPurify; no `eval`; no user-controlled redirects.

## Not deployed or not changed, with reasons
- **`submit-wisescore` rate limit**: committed to the repo, not deployed. The live source cannot be read back (its deployment metadata is missing), so deploying could overwrite newer live code. Redeploy it from the repo after a quick check.
- **`admin-actions` error text**: the repo copy is newer than the live copy. The live copy still returns database error text to signed-in admins (Low). Deploy the repo version when convenient.
- **Vite (dev server only), react-router open redirect, zod DoS**: each needs a major-version upgrade. Vite is not part of the production site. The router flaw needs user-controlled link targets, and the app has none. Plan upgrades separately.
- **`.env` stays tracked**: it holds only the public Supabase URL, project id and anon key, and the production build needs it. A warning header was added.
- **Full script-src CSP**: not added; it needs testing against analytics, embeds and inline JSON-LD, or it can break pages.
- **CORS `*`** on edge functions: acceptable because they use bearer tokens, not cookies. Tighten only if you want defence in depth.

## Owner actions (cannot be done from code)
1. Supabase Dashboard > Authentication > Providers/Password: turn on **Leaked password protection**, raise minimum length to 12.
2. Turn on **MFA** for the admin account and for GitHub.
3. Decide on **email confirmation**: a database trigger auto-confirms every new account (`auto_confirm_new_users`), so anyone can register with someone else's email. Roles are limited to student/candidate, so impact is low, but it allows spam accounts. Remove the trigger when you are ready to require email confirmation.
4. Move `pg_trgm` out of the `public` schema (Low, Supabase warning).
5. If `VITE_LEAD_WEBHOOK_URL` is set in Cloudflare, treat that URL as public: anyone can post fake leads to it.
