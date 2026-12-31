-- WiseScore Malta: official fees (read 31 Dec 2026), duplicate rows hidden, MCAST and Global College Malta added,
-- broken text "links" removed, factual visa note.
-- Old unchecked fees cleared (value was): EIE BA Business 7500, EIE MBA 13500, ITS 8000/6000/4616.67/8000/4250, MCAST 6600/5400,
-- Global College 6100/9500, AUM 5000/8000/7000/10000, Advenio 13240, UM MBA 12000, UM BCom 9000, UM Software 9000.
UPDATE public.universities u SET wisescore_enabled=false
WHERE u.country='Malta' AND u.website_url IS NULL AND EXISTS (SELECT 1 FROM public.universities k WHERE k.country=u.country AND k.university_name=u.university_name AND k.id<>u.id AND k.website_url IS NOT NULL);

INSERT INTO public.universities (country,university_name,type,website_url)
SELECT 'Malta',v.n,v.t,v.w FROM (VALUES ('MCAST','College/Institute','https://mcast.edu.mt'),('Global College Malta','College/Institute',NULL)) v(n,t,w)
WHERE NOT EXISTS (SELECT 1 FROM public.universities u WHERE u.country='Malta' AND u.university_name=v.n);

UPDATE public.university_programs SET link=NULL WHERE country='Malta' AND link IS NOT NULL AND link !~* '^https?://';
UPDATE public.university_programs SET tuition_fee=NULL WHERE country='Malta' AND tuition_fee ~ '^[0-9.]+$';

UPDATE public.university_programs SET course_name='Bachelor of Science in IT (Software Development)', department='Computer Science', tuition_fee='€10,800/yr (2026/27, non-EU)',
  external_link='https://www.um.edu.mt/courses/overview/ubscithsdvft-2026-7-o/', source_url='https://www.um.edu.mt/courses/overview/ubscithsdvft-2026-7-o/', data_status='verified', verified_at=now()
WHERE country='Malta' AND university_name='University of Malta' AND course_name='B.Sc. IT (Software Development)';

UPDATE public.university_programs SET course_name='Bachelor of Commerce (Accountancy and Economics)', department='Accounting, Financial Management, Business Administration', tuition_fee='€8,500/yr (non-EU)',
  external_link='https://www.um.edu.mt/courses/overview/ubcomaccecn-2025-6-o/', source_url='https://www.um.edu.mt/courses/overview/ubcomaccecn-2025-6-o/', data_status='partial', verified_at=now()
WHERE country='Malta' AND university_name='University of Malta' AND course_name='Bachelor of Commerce';

UPDATE public.university_programs SET tuition_fee='€19,500 for the whole degree (older MCAST figure)', external_link='https://mcast.edu.mt/wp-content/plugins/coursesimporter/data/IBMC/BC6-W01-24_PIT.pdf',
  source_url='https://mcast.edu.mt/wp-content/plugins/coursesimporter/data/IBMC/BC6-W01-24_PIT.pdf', data_status='partial', verified_at=now()
WHERE country='Malta' AND university_name='MCAST' AND course_name='Bachelor in Business Management';

INSERT INTO public.university_programs (university_id,university_name,country,course_name,level,department,tuition_fee,source_url,external_link,data_status,verified_at,status)
SELECT u.id,u.university_name,u.country,v.course,v.level,v.dept,v.fee,v.src,v.src,v.st,now(),'OPEN' FROM (VALUES
 ('University of Malta','Bachelor of Science in IT (Artificial Intelligence)','Bachelor','Computer Science, Artificial Intelligence','€10,800/yr (2027/28, non-EU)','https://www.um.edu.mt/courses/overview/ubscitharift-2027-8-o/','verified'),
 ('University of Malta','Bachelor of Science in Business and Information Technology','Bachelor','Business Administration, Computer Science','€8,500/yr (2027/28, non-EU)','https://www.um.edu.mt/courses/overview/ubscbusift-2027-8-o/','verified'),
 ('University of Malta','Master of Science in Artificial Intelligence','Master','Computer Science, Artificial Intelligence','€13,400 full course (non-EU)','https://www.um.edu.mt/courses/overview/pmsciariftr8-2026-7-o/','verified'),
 ('University of Malta','Master of Science in Information Systems','Master','Computer Science','€13,400 full course (non-EU)','https://www.um.edu.mt/courses/overview/pmsciiistftt4-2026-7-o/','verified'),
 ('International Tourism Institute','Bachelor in International Hospitality Management (Honours)','Bachelor','Tourism & Hospitality','€7,900/yr (€3,950 a semester, non-EU)','https://its.edu.mt/course?course_code=UG-IHM','verified')
) v(uni,course,level,dept,fee,src,st)
JOIN LATERAL (SELECT id,university_name,country FROM public.universities x WHERE x.country='Malta' AND x.university_name=v.uni ORDER BY (x.website_url IS NULL), x.id LIMIT 1) u ON true
WHERE NOT EXISTS (SELECT 1 FROM public.university_programs p WHERE p.university_id=u.id AND p.course_name=v.course);

INSERT INTO public.wisescore_country_rules (country,age_adjust,gap_adjust,note) VALUES
('Malta','{}','{}','Malta: courses over 90 days need a national long-stay (D) study visa, booked through VFS. Apply at least 9 weeks before the course starts. Students may usually work up to 20 hours a week after their first 90 days, with a Jobsplus licence. A visa is never guaranteed; confirm current rules with Identità.')
ON CONFLICT (country) DO UPDATE SET note=EXCLUDED.note;

-- A diploma was listed as a Bachelor's degree: hide it.
UPDATE public.university_programs SET status='CLOSED' WHERE country='Malta' AND course_name='Diploma in Hotel Operations' AND level='Bachelor';
