# Financial documents tool: country rules

The tool at `/financial-documents` (landing pages such as `/austria-financial-documents`) is a client-side tool. It runs in the browser, sends no form data anywhere and stores nothing except the progress file the student saves themselves.

**All country rules live in JSON.** No amount, age limit, threshold, source link or document list is hard-coded in UI code.

## File structure

```
src/lib/financialDocs/
  countries/
    country.schema.json   JSON Schema for a country file
    at.json  it.json      one file per country
    shared.json           income categories and evidence lists (not country-specific)
    index.ts              registry: COUNTRIES, getCountry(code or slug)
  templates/              ward-office letter templates (Nepali + English text), one JSON per template
  calc.ts                 required-funds calculator (pure functions)
  checklist.ts            proof-of-funds checklist builder
  freshness.ts            120-day / unverified banner and the 1 January amounts-year banner
  validate.ts             validates a country file (also run by the unit tests)
  pdf/                    sign-ready PDF generator (pdf-lib, Noto Sans + Noto Sans Devanagari)
  __tests__/              unit tests
src/pages/FinancialDocuments.tsx   the wizard (one page for every country)
```

## Updating a country's rules (every year, or when the authority changes something)

1. Open the official sources listed in the country's `officialSources`. Read the current figures yourself.
2. Edit `countries/<code>.json`:
   - `monthlyAmountRules.bands[*].monthlyAmount` and `amountsYear` (the year the amounts apply to);
   - `extraCosts` (thresholds and fixed monthly costs), `fees`, `bankStatementMonths`, `extraDocuments`, `acceptedFundSources`, `applyTiming`;
   - add a line to `changeLog` saying what changed and who checked it.
3. Only when you have checked the official source: set `verified: true` and `lastVerified` to today's date (`YYYY-MM-DD`). Never copy a figure from a blog, agent or social post.
4. If you could not confirm something, leave it out or list it in `unverifiedItems`. The tool then shows it with a visible "not verified" flag. Do not guess.
5. Run `npm run test:financial-docs`. The validator fails on a missing field, an unknown template, bands that overlap or leave gaps, scoring weights that do not add up, or a `verified` file without `lastVerified`.

Banners follow from the data, so nothing else needs editing:

- `verified: false`, a missing `lastVerified`, or a `lastVerified` older than 120 days shows: "Rules for <country> are not verified against the official source; this output is a preparation guide only."
- On 1 January, once the current year is later than `amountsYear`, the tool shows "<year> amounts not yet confirmed". It disappears when you set `amountsYear` to the new year.

## Adding a country

1. Copy `countries/at.json` to `countries/<code>.json` and change every value. Leave a value `null` (or the list empty) if it is unknown. A country with no bands shows "not verified" instead of a required amount.
2. Register it in `countries/index.ts`.
3. Choose its ward letters in `wardDocuments` (template ids from `templates/`). A new letter type is a new JSON file in `templates/` plus one line in `templates/index.ts`.
4. For a landing page, add a route in `src/App.tsx` (`<FinancialDocuments country="XX" />`), a line in `scripts/generate-sitemap.mjs` and one in `scripts/prerender-core.mjs`.
5. Add Nepali text (`ne`) for everything the student reads. A missing `ne` falls back to English.

## Rules for the text

- Never invent figures, sources or dates. Unknown means "not verified".
- Never advise anyone to fake, inflate or temporarily park funds. The tool tells students that funds must be genuine, with a documented source (`messages.ts`).
- Do not add analytics on form fields or any network call that carries user data.
- Have a native Nepali speaker (and, for legal wording, someone who knows the ward-office format) review any new Nepali text before it goes live.

## Amount calculator

`requiredFunds(country, input)` in `calc.ts`:

- age is measured on the intake date; the 24th birthday counts as age 24 (the age reference is flagged unverified for Austria);
- months = permit months, capped at `monthsRequired.max` (12 for Austria);
- accommodation adds only the part of the rent above the threshold, and the result also shows the total if the authority counts the whole rent;
- health insurance uses the official monthly figure unless the student enters their own;
- the formula is returned as text and shown with the result.

## Tests

`npm run test:financial-docs` runs the unit tests with `tsx` (age 23/24, 12-month cap, rent above and below the threshold, the banners, the validator, PDF generation and the checklist).
