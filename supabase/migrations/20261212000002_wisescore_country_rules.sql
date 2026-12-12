-- Country-specific admission rules for the WiseScore acceptance chance (age preference, study-gap tolerance).
-- age_adjust / gap_adjust map the form's option value -> percentage points added to the chance. Admin-editable.
CREATE TABLE IF NOT EXISTS public.wisescore_country_rules (
  country     text PRIMARY KEY,
  age_adjust  jsonb NOT NULL DEFAULT '{}'::jsonb,   -- keys: 17-20, 21-24, 25-28, 29-32
  gap_adjust  jsonb NOT NULL DEFAULT '{}'::jsonb,   -- keys: none, 0-1, 1-2, 2-3, 3+
  note        text,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.wisescore_country_rules ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "ws country rules public read" ON public.wisescore_country_rules FOR SELECT TO anon, authenticated USING (true);
  CREATE POLICY "ws country rules admin all" ON public.wisescore_country_rules FOR ALL TO authenticated
    USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Starting values: structure from counsellor experience + published rules; the point values are ESTIMATES to be reviewed/tuned by the owner.
INSERT INTO public.wisescore_country_rules (country, age_adjust, gap_adjust, note) VALUES
 ('Italy', '{"17-20":5,"21-24":0,"25-28":-5,"29-32":-10}', '{"2-3":-3,"3+":-20}',
  'Many Italian programmes rank applicants by admission-test score (TOLC/SAT) and give priority to the younger candidate on equal scores. Gaps under 3 years are usually fine; 3+ years lowers the chance.'),
 ('France', '{}', '{"2-3":-5,"3+":-40}',
  'Counsellor experience: a study gap above 3 years makes a French student visa very unlikely, so the chance is cut sharply.'),
 ('Australia', '{}', '{"2-3":-8,"3+":-20}',
  'Most Australian universities accept a study gap of up to about 2 years for undergraduate entry; longer gaps need strong documented explanation.')
ON CONFLICT (country) DO NOTHING;
