import assert from "node:assert/strict";
import { buildDigest, esc } from "./digest";
const t = (n: string, f: () => void) => { f(); console.log("ok", n); };
const a = (id: number, kind: string, title: string, body: string | null = null) => ({ id, kind, title, body, link: null, created_at: "2026-12-06T00:00:00Z" });
t("single alert uses its own title as subject", () => assert.equal(buildDigest([a(1, "application_new", "New application: Ram")]).subject, "New application: Ram"));
t("several alerts: count and employer flag", () => {
  const d = buildDigest([a(1, "application_new", "New application: Ram"), a(2, "employer_decision", "Employer wants an interview with Hari", "Truck driver · Note: soon")]);
  assert.match(d.subject, /^2 new alerts \(incl\. employer responses\)/);
  assert.match(d.text, /Truck driver · Note: soon/);
});
t("html escapes user text", () => {
  const d = buildDigest([a(1, "application_new", "New application: <script>alert(1)</script>", "A & B")]);
  assert.ok(!d.html.includes("<script>")); assert.ok(d.html.includes("&lt;script&gt;")); assert.ok(d.html.includes("A &amp; B"));
});
t("esc quotes", () => assert.equal(esc('"x"'), "&quot;x&quot;"));
t("subject length capped", () => assert.ok(buildDigest([a(1, "x", "T".repeat(500))]).subject.length <= 200));
