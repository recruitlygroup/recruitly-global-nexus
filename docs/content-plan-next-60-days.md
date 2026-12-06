# Content plan: next 60 days (employer side first)

Based on a count of the 208 published posts on 2026-12-06. Numbers below are from the repository, not estimates.

## What the blog already does well
- **Employer guides: about 47 posts.** The same 8-post series exists for four markets: Maldives (9), Mauritius (10), Romania (10), Slovenia (11). Each market has: *How to hire*, *Cost of hiring*, *Documents checklist*, *Timeline*, *Agency vs direct hiring*, *7 costly mistakes*, *Why employers hire Nepali workers*, *How to choose a recruitment partner*.
- **Study content:** Italy (18), Slovenia (13), Slovakia (12), State guides (28), College partnerships (17).

## The real gaps
| Gap | Evidence | Why it matters |
|---|---|---|
| **Australia and New Zealand employer posts** | 0 posts, yet both have full hub pages on the site | Hub pages have no supporting articles to rank or link from |
| **Bulgaria (your head office)** | 1 post | Strongest credibility story is missing |
| **Poland, Gulf (GCC), Cyprus, Greece** | 0 posts | Markets named on the site and in the hero |
| **Sector playbooks** | Drivers 1, agriculture 0, care workers 2 | Employers search by role ("hire welders"), not only by country |
| **Compliance and cost explainers that are not per-country** | 1 (EU Single Permit) | Evergreen, links to every country series |

## Priorities
### Days 1 to 30 (8 posts)
1. **Australia: How to hire Nepali skilled workers (complete employer guide).** Same outline as the Romania guide: demand, process, documents, timeline, cost, risks, next step. Link to `/australia` and `/australia/for-employers`.
2. **Australia: Cost of hiring and typical timeline.** Two posts, one per question. Link to the visa pathways page.
3. **New Zealand: How to hire (AEWV employers).** Link to `/new-zealand/visa-pathways-overview`.
4. **New Zealand: Agency vs direct hiring.**
5. **Hiring Bulgarian and EU workers through a Sofia-registered agency.** Link to the compliance and "who we are" pages.
6. **Hiring drivers from Nepal: licence, experience and document checks.** First sector playbook.
7. **Recruitment agency fees: what employers should expect to pay and what workers must never pay.** Supports the "free for workers" promise.
8. **Pillar page: "Hiring foreign workers: the employer checklist"** that links to all four country series. Evergreen.

### Days 31 to 60 (8 posts)
- Poland and Gulf: one *How to hire* guide each (check the legal basis with your Nepal licensing partner before publishing).
- Sector playbooks: welders and construction, hospitality, care workers, agriculture.
- Two case studies, once you have real, permitted examples (no invented numbers).
- A Nepali-language summary of the most-read employer post.

### Students (keep going, lower priority)
- Italy: continue the "Study in Italy" university series (feeds the deadlines tracker).
- Balance nursing with engineering, IT and hospitality programmes.

## Rules for every new post
1. **Front matter:** real publish date (never future), `category`, and 3 to 6 `tags` that include the country and the sector. The site uses category and tags to choose related articles and the closing call to action.
2. **One service link and one tool link in the body.** Employer posts link a service page (`/employers/request-talent`, `/manpower-recruitment`, a country hub). Student posts link a tool (`/wisescore`, `/study-in-italy/deadlines`, `/student-recruitment/india`).
3. **Link to two older posts** from the same series, using descriptive link text.
4. **Title pattern:** the keyword someone would search ("Cost of hiring Nepali workers in X"), not a clever title.
5. **No unverified numbers.** Cite the official source or leave it out.

## What the site now does automatically
- The closing call to action now depends on the post: employer posts send readers to *Request talent*, Italy posts to the deadlines tracker, CEE posts to the predictor, and so on (rules in `src/lib/blogLinks.ts`).
- "Related articles" now look across all posts (same category and tags rank first) and are real links that search engines can follow.
