-- Follow-ups: employer emails queued, candidates visible only to the owning employer.
\pset tuples_only on
create temp table res(name text, ok boolean, detail text);
grant all on res to public;
grant all on all tables in schema public to authenticated, service_role;
update auth.users set email='hr@acme.bg' where id='00000000-0000-0000-0000-0000000000e1';
-- employer_portal.sql left e1's opportunity live+archived; make a fresh live one for e1 via admin
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000aa',false);
set role authenticated;
do $$ declare oid uuid; lid uuid; app uuid; begin
  reset role;
  insert into public.employer_opportunities(owner_id,job_title,country,country_code,category,vacancies,salary_display,summary,description,status,submitted_at)
   values ('00000000-0000-0000-0000-0000000000e1','Welder','Romania','RO','Factory',2,'EUR 1000','Weld','Certified welders needed for a factory in Cluj, long contract.','in_review',now()) returning id into oid;
  perform set_config('app.test_oid2', oid::text, false);
  set role authenticated;
  lid := public.admin_approve_opportunity(oid,'DL-55');
  reset role;
  insert into res values ('employer email queued on approval', exists(select 1 from public.staff_alerts where kind='employer_notice' and to_email='hr@acme.bg' and title like 'Your opportunity is live%'),'');
  insert into public.job_applications(full_name,position_applied,country_applied,whatsapp_number,applied_listing_id,status,nationality,date_of_birth)
    values ('Hari Gurung','Welder','Romania','+977 9811111111',lid,'shortlisted','Nepali','1994-05-05') returning id into app;
  insert into public.job_applications(full_name,position_applied,country_applied,whatsapp_number,applied_listing_id,status) values ('Sita Rai','Welder','Romania','+977 9822222222',lid,'pending');
  perform set_config('app.test_app', app::text, false);
  perform public.admin_review_opportunity(oid,'changes_requested','x') ;
exception when others then insert into res values ('setup', false, sqlerrm); end $$;
reset role;
insert into res values ('changes-requested email carries the note', exists(select 1 from public.staff_alerts where to_email='hr@acme.bg' and title like 'Changes needed%' and body='x'),'');
update public.staff_alerts set sent_at=now();
update public.employer_accounts set status='suspended' where user_id='00000000-0000-0000-0000-0000000000e1';
update public.employer_accounts set status='approved' where user_id='00000000-0000-0000-0000-0000000000e1';
insert into res values ('account approval email queued', exists(select 1 from public.staff_alerts where title like 'Your Recruitly Group account is approved' and to_email='hr@acme.bg'),'');
-- pipeline as owner
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e1',false);
set role authenticated;
do $$ declare r jsonb; oid uuid := current_setting('app.test_oid2')::uuid; app uuid := current_setting('app.test_app')::uuid; ok boolean; begin
  r := public.employer_portal_pipeline(oid);
  insert into res values ('owner sees stage counts', (r->'counts'->>'pending')='1' and (r->'counts'->>'shortlisted')='1', r->>'counts');
  insert into res values ('owner sees only shortlisted by name', jsonb_array_length(r->'candidates')=1 and r->'candidates'->0->>'name'='Hari Gurung','');
  insert into res values ('no phone or birth date in profile', not (r->'candidates'->0 ? 'phone') and not (r->'candidates'->0 ? 'date_of_birth'),'');
  ok := public.employer_portal_decide(oid, app, 'interview', 'Call Monday');
  insert into res values ('owner can decide on shortlisted', ok,'');
  begin perform public.employer_portal_decide(oid, app, 'maybe', null); insert into res values ('invalid decision rejected', false,''); exception when others then insert into res values ('invalid decision rejected', true, sqlerrm); end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e2',false);
do $$ declare oid uuid := current_setting('app.test_oid2')::uuid; begin
  insert into res values ('other employer gets nothing', public.employer_portal_pipeline(oid) is null,'');
  insert into res values ('other employer cannot decide', public.employer_portal_decide(oid, current_setting('app.test_app')::uuid, 'pass', null) = false,'');
end $$;
reset role;
insert into res select 'decision stored and staff alerted', employer_decision='interview' and exists(select 1 from public.staff_alerts where kind='employer_decision'), '' from public.job_applications where id=current_setting('app.test_app')::uuid;
select case when ok then 'PASS ' else 'FAIL ' end || name || coalesce('  ['||left(detail,70)||']','') from res;
