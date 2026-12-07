// Pure helpers (no Deno imports) so they can be unit tested with tsx.
export interface Alert { id: number; kind: string; title: string; body: string | null; link: string | null; created_at: string; to_email?: string | null }

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildDigest(alerts: Alert[], siteUrl = "https://www.recruitlygroup.com") {
  const n = alerts.length;
  const hasEmployer = alerts.some((a) => a.kind === "employer_decision");
  const subject = n === 1 ? alerts[0].title : `${n} new alerts${hasEmployer ? " (incl. employer responses)" : ""} · ${alerts[0].title}`;
  const own = (a: Alert) => (a.link && a.link.startsWith("/") && !a.link.startsWith("//") ? `${siteUrl}${a.link}` : null);
  const text = alerts.map((a) => `• ${a.title}${a.body ? `\n  ${a.body}` : ""}${own(a) ? `\n  ${own(a)}` : ""}`).join("\n") + `\n\nOpen the admin: ${siteUrl}/admin-recruitly-secure`;
  const html = `<h2>${esc(subject)}</h2><ul>${alerts.map((a) => `<li><strong>${own(a) ? `<a href="${esc(own(a)!)}">${esc(a.title)}</a>` : esc(a.title)}</strong>${a.body ? `<br>${esc(a.body)}` : ""}</li>`).join("")}</ul><p><a href="${siteUrl}/admin-recruitly-secure">Open the admin</a></p>`;
  return { subject: subject.slice(0, 200), text, html };
}

/** One email to an employer (approval, changes requested, ...). Links are always on our own site. */
export function buildEmployerMail(a: Alert, siteUrl = "https://www.recruitlygroup.com") {
  const url = a.link && a.link.startsWith("/") ? `${siteUrl}${a.link}` : `${siteUrl}/employer/portal`;
  const text = `${a.title}\n\n${a.body ?? ""}\n\nOpen the portal: ${url}\n\nRecruitly Group`;
  const html = `<h2>${esc(a.title)}</h2>${a.body ? `<p style="white-space:pre-line">${esc(a.body)}</p>` : ""}<p><a href="${url}">Open the employer portal</a></p><p>Recruitly Group</p>`;
  return { subject: a.title.slice(0, 200), text, html };
}
