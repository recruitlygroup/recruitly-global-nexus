# Database dry-run tests

`run.sh` applies the four opportunity migrations (`20261206000001`–`4`) to a **disposable** Postgres database and runs a scenario
(`opportunity_flow.sql`) as the `anon`, `authenticated` and admin roles: publish guard, vacancy count not decremented by an application,
stage log, tracking lookup, employer link create/view/decide/revoke/expire, alert outbox, and that anonymous users cannot read private tables.

`stub_schema.sql` is a minimal stand-in for the Supabase pieces the migrations rely on (`auth.uid()`, `has_role`, `job_listings`,
`job_applications`). It is not your real schema, so a pass here means the logic works, not that your live database accepts it.
Run the migrations on a Supabase staging copy before production.

```
PGHOST=/tmp PGPORT=5544 PGUSER=pgt ./supabase/tests/run.sh
```
