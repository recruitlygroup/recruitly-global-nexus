# Italy financial tool — how to update rules
Edit `src/lib/italyFinance/rules.italy-nepal.ts` only. Copy the rule set, bump `version`, set `effectiveFrom`,
fill `sources` (official page + date checked), set `verification: "verified"`, add it to `RULESETS`.
Saved applications keep the `rule_version` they were created with.
Deploy: `npm install` (adds `docx`), `npm run build`. No database changes needed — the tool is public and runs in the browser.
