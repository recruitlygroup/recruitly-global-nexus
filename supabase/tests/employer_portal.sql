-- Employer portal: accounts, drafts, review workflow, approval creates the live listing.
\pset tuples_only on
create temp table res(name text, ok boolean, detail text);
grant all on res to public;
grant all on all tables in schema public to authenticated, service_role;
insert into auth.users(id) values ('00000000-0000-0000-0000-0000000000e1'),('00000000-0000-0000-0000-0000000000e2') on conflict do nothing;
insert into auth.users(id) values ('00000000-0000-0000-0000-0000000000aa') on conflict do nothing;
insert into public.user_roles(user_id,role) select '00000000-0000-0000-0000-0000000000aa','admin' where not exists (select 1 from public.user_roles where user_id='00000000-0000-0000-0000-0000000000aa');

-- 1. employer signs up (pending) and cannot approve themselves
set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e1',false);
do $$ begin
  insert into public.employer_accounts(user_id,company_name,account_type,country) values ('00000000-0000-0000-0000-0000000000e1','Acme Build','employer','Bulgaria');
  insert into res values ('employer account created pending', (select status from public.employer_accounts where user_id='00000000-0000-0000-0000-0000000000e1')='pending','');
  begin update public.employer_accounts set status='approved' where user_id='00000000-0000-0000-0000-0000000000e1'; insert into res values ('employer cannot self-approve', (select status from public.employer_accounts where user_id='00000000-0000-0000-0000-0000000000e1')<>'approved','silently ignored or blocked');
  exception when others then insert into res values ('employer cannot self-approve', true, sqlerrm); end;
  begin insert into public.employer_accounts(user_id,company_name,status) values ('00000000-0000-0000-0000-0000000000e2','Sneaky','approved'); insert into res values ('cannot create pre-approved account for others', false,'');
  exception when others then insert into res values ('cannot create pre-approved account for others', true, sqlerrm); end;
end $$;

-- 2. draft and edit
do $$ declare oid uuid; begin
  insert into public.employer_opportunities(owner_id,job_title,country,country_code,category,vacancies,salary_display,summary,description)
   values ('00000000-0000-0000-0000-0000000000e1','Rebar Fixer','Bulgaria','BG','Construction',4,'EUR 900-1100','Fix rebar on sites','Experienced rebar fixers needed for a residential project in Sofia, contract 2 years.') returning id into oid;
  perform set_config('app.test_oid', oid::text, false);
  insert into res values ('draft created', true, '');
  begin update public.employer_opportunities set status='live' where id=oid; insert into res values ('employer cannot set status live', (select status from public.employer_opportunities where id=oid)<>'live','');
  exception when others then insert into res values ('employer cannot set status live', true, sqlerrm); end;
  begin perform public.submit_opportunity(oid); insert into res values ('submit blocked until account approved', false, 'submitted');
  exception when others then insert into res values ('submit blocked until account approved', sqlerrm like '%awaiting approval%', sqlerrm); end;
end $$;

-- 3. strangers cannot see or edit it
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e2',false);
insert into res select 'other employer cannot read draft', count(*)=0, '' from public.employer_opportunities;
reset role; select set_config('request.jwt.claim.sub','',false);
set role anon;
do $$ begin begin perform count(*) from public.employer_opportunities; insert into res values ('anon cannot read opportunities', false,''); exception when others then insert into res values ('anon cannot read opportunities', true,''); end; end $$;
reset role;

-- 4. admin approves the account, employer submits
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000aa',false);
set role authenticated;
update public.employer_accounts set status='approved' where user_id='00000000-0000-0000-0000-0000000000e1';
insert into res select 'admin approved account', status='approved' and reviewed_at is not null, '' from public.employer_accounts where user_id='00000000-0000-0000-0000-0000000000e1';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e1',false);
do $$ declare oid uuid := current_setting('app.test_oid')::uuid; begin
  perform public.submit_opportunity(oid);
  insert into res values ('submit moves to in_review', (select status from public.employer_opportunities where id=oid)='in_review','');
  begin update public.employer_opportunities set job_title='Changed after submit' where id=oid;
    insert into res values ('employer cannot edit while in review', (select job_title from public.employer_opportunities where id=oid)='Rebar Fixer','row filtered by policy');
  exception when others then insert into res values ('employer cannot edit while in review', true, sqlerrm); end;
end $$;

reset role;
insert into res values ('staff alert queued on submit', exists(select 1 from public.staff_alerts where kind='opportunity_submitted'),'');
set role authenticated;
-- 5. admin: request changes, employer resubmits, admin approves
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000aa',false);
do $$ declare oid uuid := current_setting('app.test_oid')::uuid; lid uuid; begin
  begin perform public.admin_review_opportunity(oid,'changes_requested',''); insert into res values ('review note required', false,''); exception when others then insert into res values ('review note required', true, sqlerrm); end;
  perform public.admin_review_opportunity(oid,'changes_requested','Please add accommodation details');
  insert into res values ('changes requested', (select status from public.employer_opportunities where id=oid)='changes_requested','');
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e1',false);
do $$ declare oid uuid := current_setting('app.test_oid')::uuid; begin
  update public.employer_opportunities set accommodation='Provided by employer', food='Not provided', transport='Not provided' where id=oid;
  insert into res values ('employer can edit after changes requested', (select accommodation from public.employer_opportunities where id=oid)='Provided by employer','');
  perform public.submit_opportunity(oid);
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e2',false);
do $$ declare oid uuid := current_setting('app.test_oid')::uuid; begin
  begin perform public.submit_opportunity(oid); insert into res values ('other employer cannot submit it', false,''); exception when others then insert into res values ('other employer cannot submit it', true, sqlerrm); end;
  begin perform public.admin_approve_opportunity(oid,'DL-9'); insert into res values ('non-admin cannot approve', false,''); exception when others then insert into res values ('non-admin cannot approve', true, sqlerrm); end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000aa',false);
do $$ declare oid uuid := current_setting('app.test_oid')::uuid; lid uuid; begin
  begin perform public.admin_approve_opportunity(oid,' '); insert into res values ('approve needs demand ref', false,''); exception when others then insert into res values ('approve needs demand ref', true, sqlerrm); end;
  lid := public.admin_approve_opportunity(oid,'DL-2026-77');
  insert into res select 'approval publishes listing', publish_state='published' and status='OPEN' and slug like 'rebar-fixer-bulgaria-%' and employer_name='Acme Build' and remaining_vacancies=4 and accommodation='Provided by employer', coalesce(slug,'') from public.job_listings where id=lid;
  insert into res select 'compliance record created', compliance_confirmed and demand_letter_ref='DL-2026-77', '' from public.job_listing_internal where job_listing_id=lid;
  perform public.admin_approve_opportunity(oid,'');
  insert into res select 'live re-save keeps demand ref', demand_letter_ref='DL-2026-77', '' from public.job_listing_internal where job_listing_id=lid;
  insert into res values ('opportunity is live and linked', (select status||listing_id::text from public.employer_opportunities where id=oid)='live'||lid::text,'');
end $$;
reset role;

-- 6. employer archives: public listing closes
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e1',false);
set role authenticated;
do $$ declare oid uuid := current_setting('app.test_oid')::uuid; begin
  perform public.archive_opportunity(oid);
  insert into res values ('archive closes the public listing', (select l.publish_state||l.status from public.job_listings l join public.employer_opportunities o on o.listing_id=l.id where o.id=oid)='archivedCLOSED','');
end $$;
reset role;
select case when ok then 'PASS ' else 'FAIL ' end || name || coalesce('  ['||left(detail,70)||']','') from res;
