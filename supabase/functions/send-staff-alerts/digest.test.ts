import assert from "node:assert/strict";
import { buildDigest, buildEmployerMail, esc } from "./digest";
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
t("employer mail links to the portal and escapes text", () => {
  const m = buildEmployerMail({ ...a(1, "employer_notice", "Changes needed: Welder", "Add <b>salary</b>"), link: "/employer/portal/abc", to_email: "x@y.z" });
  assert.match(m.text, /https:\/\/www\.recruitlygroup\.com\/employer\/portal\/abc/);
  assert.ok(!m.html.includes("<b>")); assert.ok(m.html.includes("&lt;b&gt;salary"));
});
t("employer mail ignores external links", () => assert.match(buildEmployerMail({ ...a(1, "employer_notice", "x"), link: "https://evil.example" }).text, /recruitlygroup\.com\/employer\/portal\n/));
t("alerts with an own-site link are clickable; external links are ignored", () => {
  const d = buildDigest([{ ...a(1, "opportunity_submitted", "Opportunity for review: Welder"), link: "/admin-recruitly-secure?tab=employer-requests" }, { ...a(2, "x", "Evil"), link: "https://evil.example/x" }, { ...a(3, "x", "Proto"), link: "//evil.example" }]);
  assert.ok(d.html.includes('<a href="https://www.recruitlygroup.com/admin-recruitly-secure?tab=employer-requests">Opportunity for review: Welder</a>'));
  assert.ok(!d.html.includes("evil.example")); assert.ok(!d.text.includes("evil.example"));
});

import { withReviewLinks } from "./digest";
t("review links: none leaves digest unchanged", () => { const b = { subject: "s", text: "t", html: "<p>h</p>" }; assert.equal(withReviewLinks(b, []), b); });
t("review links: escaped in html, plain in text", () => {
  const d = withReviewLinks({ subject: "s", text: "t", html: "<p>h</p>" }, [{ title: "Cook <b>", company: "A & B", url: "https://x.test/r?t=a.b" }]);
  assert.match(d.html, /Cook &lt;b&gt;/); assert.match(d.html, /A &amp; B/); assert.match(d.html, /href="https:\/\/x\.test\/r\?t=a\.b"/);
  assert.match(d.text, /https:\/\/x\.test\/r\?t=a\.b/);
});
