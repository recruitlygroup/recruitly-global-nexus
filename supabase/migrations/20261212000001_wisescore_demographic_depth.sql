-- WiseScore demographics v2: per-group score weights, per-group risk note, per-country acceptance adjustment,
-- and regional groups. Additive and safe to re-run. All new values are neutral (100% weights, 0 adjustment) until an admin tunes them.
ALTER TABLE public.wisescore_demographics
  ADD COLUMN IF NOT EXISTS risk_note          text,
  ADD COLUMN IF NOT EXISTS grade_weight       integer NOT NULL DEFAULT 100 CHECK (grade_weight BETWEEN 0 AND 200),
  ADD COLUMN IF NOT EXISTS english_weight     integer NOT NULL DEFAULT 100 CHECK (english_weight BETWEEN 0 AND 200),
  ADD COLUMN IF NOT EXISTS background_weight  integer NOT NULL DEFAULT 100 CHECK (background_weight BETWEEN 0 AND 200);

CREATE TABLE IF NOT EXISTS public.wisescore_demographic_country_adjust (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  demographic_id     uuid NOT NULL REFERENCES public.wisescore_demographics(id) ON DELETE CASCADE,
  country            text NOT NULL,
  acceptance_adjust  integer NOT NULL CHECK (acceptance_adjust BETWEEN -50 AND 50),
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (demographic_id, country)
);
ALTER TABLE public.wisescore_demographic_country_adjust ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "ws country adjust public read" ON public.wisescore_demographic_country_adjust FOR SELECT TO anon, authenticated USING (true);
  CREATE POLICY "ws country adjust admin all" ON public.wisescore_demographic_country_adjust FOR ALL TO authenticated
    USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Regional groups (neutral until tuned). South Asian already exists and is listed first, so it keeps matching first.
INSERT INTO public.wisescore_demographics (label, nationalities, sort_order)
SELECT v.label, v.nats, v.ord FROM (VALUES
  ('East & Southeast Asia', ARRAY['Bruneian','Burmese','Cambodian','Chinese','Filipino','Indonesian','Japanese','Laotian','Malaysian','Singaporean','South Korean','Taiwanese','Thai','Vietnamese'], 2),
  ('Central Asia, Caucasus & CIS', ARRAY['Armenian','Azerbaijani','Belarusian','Georgian','Kazakh','Kyrgyz','Moldovan','Mongolian','Russian','Tajik','Turkmen','Ukrainian','Uzbek'], 3),
  ('Middle East & North Africa', ARRAY['Algerian','Bahraini','Egyptian','Emirati','Iranian','Iraqi','Jordanian','Kuwaiti','Lebanese','Libyan','Moroccan','Omani','Qatari','Saudi','Syrian','Tunisian','Yemeni'], 4),
  ('Sub-Saharan Africa', ARRAY['Angolan','Beninese','Burkinabe','Burundian','Cameroonian','Cape Verdean','Central African','Chadian','Comoran','Congolese','Djiboutian','Equatorial Guinean','Eritrean','Ethiopian','Gabonese','Gambian','Ghanaian','Guinean','Ivorian','Kenyan','Liberian','Malagasy','Malawian','Malian','Mauritanian','Mauritian','Mozambican','Namibian','Nigerian','Rwandan','Senegalese','Somali','South African','Sudanese','Tanzanian','Togolese','Ugandan','Zambian','Zimbabwean'], 5)
) AS v(label, nats, ord)
WHERE NOT EXISTS (SELECT 1 FROM public.wisescore_demographics d WHERE d.label = v.label);

-- Nepal gets its own group (listed before South Asian) so it can be tuned separately.
INSERT INTO public.wisescore_demographics (label, nationalities, no_english_penalty, acceptance_adjust, is_default, sort_order)
SELECT 'Nepal', ARRAY['Nepalese'], 15, 0, false, 0
WHERE NOT EXISTS (SELECT 1 FROM public.wisescore_demographics WHERE label = 'Nepal');
