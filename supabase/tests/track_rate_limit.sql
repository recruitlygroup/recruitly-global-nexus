-- 5 failed lookups lock a code; a different code is unaffected.
begin;
create temp table _r (n int, r jsonb);
do $$ declare i int; begin
  for i in 1..6 loop insert into _r values (i, public.track_application('ZZZZZZZZ','1234')); end loop;
  insert into _r values (7, public.track_application('YYYYYYYY','1234'));
end $$;
select case when (select r->>'locked' from _r where n=6)='true' and (select r from _r where n=5) is null then ' PASS code locks after 5 failures' else ' FAIL code lock' end;
select case when (select r from _r where n=7) is null then ' PASS other code not locked' else ' FAIL other code locked' end;
rollback;
