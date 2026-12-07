#!/usr/bin/env bash
# Dry-runs the opportunity / pipeline / employer-link / alert migrations on a THROWAWAY local Postgres (never your live DB).
# Needs PostgreSQL server binaries and a database you can drop: e.g.  PGHOST=/tmp PGPORT=5544 PGUSER=pgt ./supabase/tests/run.sh
# Prints PASS/FAIL lines; exits 1 if any FAIL.
set -euo pipefail
cd "$(dirname "$0")/../.."
DB="${TEST_DB:-opp_flow_test}"
P="psql -v ON_ERROR_STOP=1 -q -t"
$P -d postgres -c "drop database if exists $DB" -c "create database $DB" 2>&1 | grep -v NOTICE || true
$P -d "$DB" -f supabase/tests/stub_schema.sql -f supabase/tests/stub_vacancy_trigger.sql 2>&1 | grep -v NOTICE || true
for f in supabase/migrations/20261206000001_*.sql supabase/migrations/20261206000002_*.sql supabase/migrations/20261206000003_*.sql supabase/migrations/20261206000004_*.sql supabase/migrations/20261208000001_*.sql supabase/migrations/20261209000001_*.sql supabase/migrations/20261211000001_*.sql supabase/migrations/20261211000002_*.sql; do
  $P -d "$DB" -f "$f" 2>&1 | grep -v NOTICE || true
done
OUT=$( (psql -q -t -d "$DB" -f supabase/tests/opportunity_flow.sql 2>&1; psql -q -t -d "$DB" -f supabase/tests/employer_portal.sql 2>&1; psql -q -t -d "$DB" -f supabase/tests/employer_followups.sql 2>&1; psql -q -t -d "$DB" -f supabase/tests/track_rate_limit.sql 2>&1) | grep -E "^ (PASS|FAIL)" || true)
echo "$OUT"
echo "$OUT" | grep -q "^ FAIL" && exit 1
[ -n "$OUT" ] || { echo "no results produced"; exit 1; }
