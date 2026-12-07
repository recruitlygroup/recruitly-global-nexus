# Staff guide: posting jobs and running the pipeline

For the Recruitly Group team. Admin address: `/admin-recruitly-secure`. You need an admin account.

The flow in one line: **employer demand → vacancy (draft) → compliance sign-off → published page → applications → stages → employer shortlist link → placement.**

---

## 1. Posting a vacancy

1. **Admin → Jobs → Add Job.** Fill the basics: country, category, job title, vacancies, salary min/max/currency, salary text shown to users. Save. The job starts as a **draft**: nobody sees it.
2. Click the **page icon** on that row. This opens the editor with five sections.

| Section | What to enter | Tip |
|---|---|---|
| 1. Employer | Employer name (public), country, type (worker or intern), sourcing country | Use the real company name only if the employer agreed to be named. |
| 2. Role | Summary (1–2 sentences), description, responsibilities (one per line, at least 3), hours, contract | The summary is what appears in lists and Google. Make it specific: role, place, who it suits. |
| 3. Eligibility | Minimum experience, skills, languages marked Required or Preferred | Only mark a language Required if the employer will really refuse without it. |
| 4. Logistics | Accommodation, food, transport, salary text, start date, deadline | Never leave blank. If it is not provided, write **Not provided**. Workers compare these first. |
| 5. Compliance (staff only) | Demand letter / authorisation reference, employer contact, notes, sign-off tick | Never shown publicly. |

3. Watch the **Publish checklist** at the bottom. **Publish stays disabled until all 10 items are ticked.** The database also refuses to publish without the sign-off, so this cannot be bypassed by mistake.
4. Click **Publish**. The job now has its own page at `recruitlygroup.com/jobs/<slug>` and appears on the job board.

**Before you tick the sign-off, confirm:** the vacancy is authorised for foreign employment, the employer's demand matches what you wrote, and **no fee is charged to workers**. Ticking it means you personally checked.

**To take a job down:** open the editor and click **Unpublish**, or set the status to CLOSED in the Jobs table.

**New jobs and Google:** the page works immediately for visitors. The search-friendly version appears after the next site deploy, so it may take up to a day to be indexed.

---

## 2. When applications arrive

You get an alert (email and/or webhook) as a digest, usually within 5 minutes. You can also click **Alerts** on the Applications tab to send pending alerts now.

Open **Admin → Applications**:
- Filter by **vacancy** and click a **stage chip** to see only that stage.
- Change a stage with the dropdown in the last column.
- The **clock icon** next to the stage opens the history: who moved it and when, plus the candidate's tracking code.
- Older applications may have no vacancy. In the history dialog, pick the vacancy from the selector. Only applications attached to a vacancy can appear on an employer shortlist.

### What each stage means

| Stage | Move a candidate here when |
|---|---|
| Applied | Automatic on submission. |
| Screened | You checked the profile, documents and trade. |
| Interview | An interview (ours or the employer's) is scheduled. |
| Shortlisted | You are putting the candidate in front of the employer. **This makes them visible on the employer link.** |
| Selected | The employer chose the candidate. |
| Documents | Collecting passport, police certificate, medical and similar. |
| Visa | Permit or visa process is running. |
| Deployed | Travelled and started work. |
| Not selected / Withdrawn | End of the road. Tell the candidate. |

Moving a stage does not message the candidate automatically. For the four common stages a copy-paste message template opens; send it by WhatsApp or email.

---

## 3. Candidates asking "what is my status?"

After applying, every candidate sees a **tracking code**. They check progress at **recruitlygroup.com/track** with the code and the **last 4 digits** of the WhatsApp or Telegram number on their application.

Suggested reply on WhatsApp:

> You can check your application any time at recruitlygroup.com/track. Enter your tracking code (8 letters and numbers, shown after you applied) and the last 4 digits of your WhatsApp number. If you lost the code, tell us your full name and we will send it.

If a candidate lost the code, find them in Applications, open the history icon, and send the code. **Only send it to the phone number on the application.**

---

## 4. Showing candidates to an employer

1. **Jobs → link icon** on that vacancy → optional label (for example "Trans BG, HR manager") → **Create link**.
2. **Copy it immediately.** It is shown once. Send it to the employer.
3. Move suitable candidates to **Shortlisted**. They appear on the employer's page with name, age, nationality, location and trade. Phone numbers, passports and documents are never shown.
4. The employer clicks **Interested**, **Request interview** or **Not suitable**, optionally with a note. You get an alert, and a badge appears next to the candidate in Applications.
5. **You** decide what happens next (schedule the interview, move the stage). The employer's click does not change the stage by itself.

Links expire after 60 days. Revoke a link from the same dialog if it was sent to the wrong person. The dialog also shows when it was last opened.

**Share contact details only after the employer confirms interest**, as the employer page says.

---

## 5. Things never to do

- Never charge workers a placement fee, and never publish a job that implies one.
- Never publish a vacancy without the demand letter / authorisation reference.
- Never paste passport numbers, phone numbers or documents into the public description or into an employer note.
- Never send an employer link to a personal chat group.
- Never promise visa approval. Authorities decide.

## 6. Quick fixes

| Problem | Fix |
|---|---|
| Publish button is disabled | Read the checklist; every unticked line says what is missing. |
| "Cannot publish: compliance sign-off missing" | Tick the sign-off in section 5, click Save, then Publish. |
| Candidate cannot find their application on /track | Check the last 4 digits match the WhatsApp **or** Telegram number they typed on the form. |
| Employer link says "not available" | Expired or revoked. Create a new one. |
| Employer shortlist is empty | No candidate on that vacancy is at Shortlisted or Selected, or the candidates were never attached to the vacancy. |
| No alert emails | Click Alerts. If it errors, ask the developer to check the `send-staff-alerts` function and the email secrets. |


## Employer and agency portal (employers post their own opportunities)

Employers and agencies sign up at **/employer/portal**, draft opportunities section by section, and press **Submit for review**. Nothing they write is public until you approve it.

**Your steps (Admin → Hiring → Employer Requests)**

1. **Accounts tab**: new companies appear as *pending* (you also get a staff alert). Check the company is real, then **Approve**. Employers can draft before approval but cannot submit.
2. **Opportunities tab → Needs review**: open a request. You can edit any field yourself; the checklist at the top shows what is missing.
3. Choose one:
   - **Approve and publish**: enter the demand letter / authorisation reference. This records the compliance sign-off and creates the live public listing (`/jobs/...`). Candidates then apply as usual.
   - **Request changes**: write what to fix. The employer sees your note and can edit and resubmit.
   - **Reject**: write the reason. The employer sees it.
4. Live opportunities can be adjusted later: open it, edit, **Save and update live listing**.

Employers can close a live opportunity themselves; it disappears from the public site immediately.
