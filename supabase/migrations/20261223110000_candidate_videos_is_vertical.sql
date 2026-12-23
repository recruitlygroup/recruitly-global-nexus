-- Vertical (9:16) videos such as YouTube Shorts get a tall player instead of a wide one.
ALTER TABLE public.candidate_videos ADD COLUMN IF NOT EXISTS is_vertical boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.candidate_videos.is_vertical IS 'True for vertical (9:16) videos such as YouTube Shorts: the player is shown tall instead of wide.';
UPDATE public.candidate_videos SET is_vertical = true WHERE candidate_code = 'NP-NAIL-001';
