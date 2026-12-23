-- Experience is optional: when it is not stated, the card shows no experience line instead of a wrong "0 years".
ALTER TABLE public.candidate_videos ALTER COLUMN experience_years DROP NOT NULL;
ALTER TABLE public.candidate_videos ALTER COLUMN experience_years DROP DEFAULT;
COMMENT ON COLUMN public.candidate_videos.experience_years IS 'Years of experience. NULL when not stated: the card then shows no experience line instead of a wrong number.';
