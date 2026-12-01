-- Allow New Zealand B2B hiring enquiries (the b2b_leads.market CHECK previously allowed only 'australia').
ALTER TABLE public.b2b_leads DROP CONSTRAINT IF EXISTS b2b_leads_market_check;
ALTER TABLE public.b2b_leads
  ADD CONSTRAINT b2b_leads_market_check CHECK (market IN ('australia', 'newzealand'));
