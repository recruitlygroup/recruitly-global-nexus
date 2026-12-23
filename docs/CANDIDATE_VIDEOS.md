# Candidate video showcase: how to add videos

Pages: `/employers/candidate-videos` (hub) and `/employers/candidate-videos/<trade>` (for example `nail-technicians`).
Videos live in the Supabase table `candidate_videos`. Adding a video is a row, not a code change.

## Add a video (Supabase > Table editor > candidate_videos > Insert row, or SQL)
```sql
insert into public.candidate_videos
  (candidate_code, first_name, trade, specialties, experience_years, availability, youtube_id, published, consent_recorded_at)
values
  ('NP-NAIL-001', 'Firstname', 'nail-technicians', '{gel,nail-art}', 4, 'available', 'YOUTUBE11CHR', true, now());
```
- `candidate_code`: unique ID shown to employers (capitals, digits, dash).
- `first_name`: first name ONLY. Never store surnames, phones or emails in this table.
- `specialties`: values from the trade's list in `src/data/candidateVideos.ts` (nail-technicians: gel, acrylic, nail-art, manicure, pedicure, extensions).
- `youtube_id`: the 11 characters after `v=` (unlisted videos work).
- `published = true` is refused by the database unless `consent_recorded_at` is set. Record written consent first.
- When a candidate is placed, set `availability = 'placed'`. The card stays visible with a disabled button.
- `is_vertical`: set `true` for vertical videos (YouTube Shorts) so the player is tall. Default `false` (wide).
- `sort_order`: lower numbers show first (after available candidates). Default 0.

## Add a new trade
1. Add an entry to `TRADES` in `src/data/candidateVideos.ts` (copy the nail-technicians entry; set `live: true`, keep `indexed: false`).
2. Add videos with `trade = '<slug>'`.
3. When the first videos are published, set `indexed: true`. That adds the page to the sitemap and the prerendered SEO tags.

## Requests
"Request this candidate" saves through the existing `submit-hiring-request` intake, so it appears in the admin Hiring tab with the candidate ID in the role line and details.
