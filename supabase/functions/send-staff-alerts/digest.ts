// Pure helpers (no Deno imports) so they can be unit tested with tsx.
export interface Alert { id: number; kind: string; title: string; body: string | null; link: string | null; created_at: string }

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildDigest(alerts: Alert[], siteUrl = "https://www.recruitlygroup.com") {
  const n = alerts.length;
  const hasEmployer = alerts.some((a) => a.kind === "employer_decision");
  const subject = n === 1 ? alerts[0].title : `${n} new alerts${hasEmployer ? " (incl. employer responses)" : ""} · ${alerts[0].title}`;
  const text = alerts.map((a) => `• ${a.title}${a.body ? `\n  ${a.body}` : ""}`).join("\n") + `\n\nOpen the admin: ${siteUrl}/admin-recruitly-secure`;
  const html = `<h2>${esc(subject)}</h2><ul>${alerts.map((a) => `<li><strong>${esc(a.title)}</strong>${a.body ? `<br>${esc(a.body)}` : ""}</li>`).join("")}</ul><p><a href="${siteUrl}/admin-recruitly-secure">Open the admin</a></p>`;
  return { subject: subject.slice(0, 200), text, html };
}
