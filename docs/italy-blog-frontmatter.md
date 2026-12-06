# Updating Italy deadlines and scholarships from a blog post

The Italy pages (`/study-in-italy`, `/deadlines`, `/scholarships`, `/universities/<uni>`) rebuild on every deploy from:

1. `src/data/italy/*.base.json`: imported from your research workbook.
2. Your blog posts in `src/content/blogs/`.

## Automatic (no extra work)
Any published post whose title or tags name an Italian university, in category "Study in Italy" (or with "Italy" in the tags), appears
under **"Our guides to <university>"** on that university's page, and in "Latest university guides" on the hub.

## Updating a deadline (add these lines to the post's front matter)
```yaml
italy_university: "University of Padua"   # any spelling we know works: Padova, Università degli Studi di Padova...
italy_call: "Second Call"                 # which call; matches an existing call by name, otherwise a new call is added
italy_opens: 2026-12-01                   # YYYY-MM-DD only
italy_deadline: 2027-03-01                # YYYY-MM-DD only
italy_fee: "€30"                          # optional
italy_english: "Medium of Instructions"   # optional
italy_level: "master"                     # optional: bachelor | master | both
italy_note: "Limited programmes only"     # optional
```

## Updating a regional scholarship
```yaml
italy_university: "University of Bologna"
italy_type: scholarship
italy_body: "ER.GO"
italy_opens: 2027-06-20
italy_deadline: 2027-08-25
italy_cycle: "2027/28"
italy_docs: "Legalize/Apostille + Italian Translation"
```

## Rules the build enforces
- Dates must be `YYYY-MM-DD`. A wrong date is **skipped with a warning** (shown in the build log); the old date stays.
- A deadline earlier than its opening date is skipped.
- If two posts update the same call, the more recent post (`last_modified`, else `date`) wins.
- An unknown university name creates a new university page and prints a warning so you can check the spelling.
- Open / Closed / Opens soon is never written anywhere: it is calculated from the dates whenever a page is shown.

## Re-importing the workbook
```
python3 scripts/italy-import-xlsx.py path/to/Italy_Study_Programs.xlsx
npm run italy:intel
```
