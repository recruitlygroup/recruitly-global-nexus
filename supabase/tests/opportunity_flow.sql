\pset tuples_only on
create temp table res(name text, ok boolean, detail text);
grant all on res to public;
select set_config('request.jwt.claim.sub','',false);
-- seed
insert into auth.users(id) values ('00000000-0000-0000-0000-0000000000aa');
insert into public.user_roles(user_id,role) values ('00000000-0000-0000-0000-0000000000aa','admin');
insert into public.job_listings(id,job_title,country,remaining_vacancies,total_vacancies,vacancies,status) values ('11111111-1111-1111-1111-111111111111','Truck Driver','Bulgaria',5,5,5,'OPEN'),('22222222-2222-2222-2222-222222222222','Welder','Romania',3,3,3,'OPEN');

-- 1. publish guard
do $$ begin
  insert into res select 'new listing defaults to draft', (select publish_state from public.job_listings where id='11111111-1111-1111-1111-111111111111')='draft', '';
  begin update public.job_listings set publish_state='published' where id='11111111-1111-1111-1111-111111111111';
    insert into res values ('publish blocked without sign-off', false, 'update succeeded');
  exception when others then insert into res values ('publish blocked without sign-off', true, sqlerrm); end;
  insert into public.job_listing_internal(job_listing_id,demand_letter_ref,compliance_confirmed) values ('11111111-1111-1111-1111-111111111111','DL-1',true);
  update public.job_listings set publish_state='published' where id='11111111-1111-1111-1111-111111111111';
  insert into res select 'publish allowed after sign-off + published_at set', publish_state='published' and published_at is not null, '' from public.job_listings where id='11111111-1111-1111-1111-111111111111';
end $$;

-- 2. anon applies (tracking code + applied_listing_id), vacancy count must NOT drop
set role anon;
insert into public.job_applications(full_name,position_applied,country_applied,whatsapp_number,tracking_code,applied_listing_id,date_of_birth,trade)
 values ('Ram Thapa','Truck Driver','Bulgaria','+977 9841234567','K7M2QX9P','11111111-1111-1111-1111-111111111111','1995-03-01','Driver');
insert into public.job_applications(full_name,position_applied,country_applied,whatsapp_number,applied_listing_id)
 values ('Other Person','Welder','Romania','+977 9800000000','22222222-2222-2222-2222-222222222222');
reset role;
insert into res select 'applying does not decrement remaining_vacancies', remaining_vacancies=5, remaining_vacancies::text from public.job_listings where id='11111111-1111-1111-1111-111111111111';
insert into res select 'default tracking code generated for 2nd row', length(tracking_code)=8, tracking_code from public.job_applications where full_name='Other Person';
insert into res select 'stage log seeded on insert', count(*)=1, '' from public.application_stage_log l join public.job_applications a on a.id=l.application_id where a.full_name='Ram Thapa';
insert into res select 'alert queued for new application', count(*)=2, '' from public.staff_alerts where kind='application_new';

-- 3. tracking RPC as anon
set role anon;
do $$ declare r jsonb; t0 timestamptz; begin
  r := public.track_application('k7m2qx9p','4567');
  insert into res values ('track: correct code+last4 returns stage', r->>'stage'='pending', r::text);
  insert into res values ('track: no personal data in result', not (r ? 'full_name' or r ? 'whatsapp_number' or r ? 'passport_number'), '');
  t0 := clock_timestamp();
  insert into res values ('track: wrong last4 returns null', public.track_application('K7M2QX9P','0000') is null, '');
  insert into res values ('track: miss is slowed (>=0.5s)', clock_timestamp()-t0 >= interval '0.5 seconds', (clock_timestamp()-t0)::text);
  insert into res values ('track: short last4 rejected', public.track_application('K7M2QX9P','45') is null, '');
end $$;
reset role;

-- 4. staff moves stage -> log
update public.job_applications set status='shortlisted' where full_name='Ram Thapa';
update public.job_applications set status='shortlisted' where full_name='Other Person';
insert into res select 'stage change logged', count(*)=2, string_agg(to_status,'>' order by changed_at) from public.application_stage_log l join public.job_applications a on a.id=l.application_id where a.full_name='Ram Thapa';

-- 5. employer link: anon cannot create; admin can
set role anon;
do $$ begin begin perform public.create_employer_link('11111111-1111-1111-1111-111111111111','x'); insert into res values('anon cannot create link', false,''); exception when others then insert into res values('anon cannot create link', true, sqlerrm); end; end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000aa',false);
set role authenticated;
create temp table tok(t text); grant all on tok to public;
insert into tok select public.create_employer_link('11111111-1111-1111-1111-111111111111','HR');
reset role;
select set_config('request.jwt.claim.sub','',false);
insert into res select 'admin creates 64-hex token, stored hashed', length(t)=64 and not exists(select 1 from public.employer_access_links where token_hash=t), '' from tok;

-- 6. employer view/decide as anon
set role anon;
do $$ declare tk text; r jsonb; cid uuid; oid uuid; ok boolean; begin
  select t into tk from tok;
  r := public.employer_shortlist(tk);
  insert into res values ('shortlist shows only own vacancy candidate', jsonb_array_length(r->'candidates')=1 and r->'candidates'->0->>'name'='Ram Thapa', r->'candidates'->0::text);
  insert into res values ('shortlist hides phone/passport/dob/tracking', not (r->'candidates'->0 ?| array['whatsapp_number','passport_number','date_of_birth','tracking_code','phone']), '');
  cid := (r->'candidates'->0->>'id')::uuid;
  ok := public.employer_decide(tk, cid, 'interview', 'next week please');
  insert into res values ('employer can decide on own candidate', ok, '');
  select id into oid from public.job_applications where full_name='Other Person';
  ok := false; begin ok := public.employer_decide(tk, oid, 'interested', null); exception when others then ok:=false; end;
  insert into res values ('employer cannot decide on other vacancy candidate', ok=false, '');
  begin perform public.employer_decide(tk, cid, 'hired!', null); insert into res values('invalid decision rejected', false,''); exception when others then insert into res values('invalid decision rejected', true, sqlerrm); end;
  insert into res values ('bad token returns null', public.employer_shortlist('nope') is null, '');
end $$;
reset role;
insert into res select 'decision stored with note', employer_decision='interview' and employer_note='next week please', '' from public.job_applications where full_name='Ram Thapa';
insert into res select 'alert queued for employer decision', count(*)=1, max(title) from public.staff_alerts where kind='employer_decision';

-- 7. revoke / expiry
update public.employer_access_links set revoked_at=now();
set role anon;
do $$ declare tk text; begin select t into tk from tok; insert into res values ('revoked token stops working', public.employer_shortlist(tk) is null, ''); end $$;
reset role;
update public.employer_access_links set revoked_at=null, expires_at=now()-interval '1 day';
set role anon;
do $$ declare tk text; begin select t into tk from tok; insert into res values ('expired token stops working', public.employer_shortlist(tk) is null, ''); end $$;

-- 8. anon cannot read private tables or call internals
do $$ declare tbl text; begin
  foreach tbl in array array['job_listing_internal','employer_access_links','staff_alerts','application_stage_log'] loop
    begin execute format('select 1 from public.%I limit 1', tbl); insert into res values ('anon blocked: '||tbl, false, 'readable');
    exception when others then insert into res values ('anon blocked: '||tbl, true, ''); end;
  end loop;
  begin perform public._employer_link_listing('x'); insert into res values('anon cannot call internal helper', false,''); exception when others then insert into res values('anon cannot call internal helper', true,''); end;
  begin perform public.bump_alert_attempts(array[1]::bigint[]); insert into res values('anon cannot bump attempts', false,''); exception when others then insert into res values('anon cannot bump attempts', true,''); end;
end $$;
reset role;

select case when ok then 'PASS ' else 'FAIL ' end || name || coalesce('  ['||left(detail,70)||']','') from res;
