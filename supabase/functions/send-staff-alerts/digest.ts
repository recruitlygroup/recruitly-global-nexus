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

export interface ReviewItem { title: string; company: string; url: string }

/** Adds a "waiting for your decision" block with one review link per opportunity (links open a page; nothing is decided by opening them). */
export function withReviewLinks(d: { subject: string; text: string; html: string }, items: ReviewItem[]) {
  if (items.length === 0) return d;
  const text = `${d.text}\n\nWaiting for your decision (links expire in 3 days):\n` + items.map((i) => `• ${i.title} (${i.company})\n  ${i.url}`).join("\n");
  const html = d.html + `<h3>Waiting for your decision</h3><p>Open a link to read the opportunity and approve, ask for changes or reject. Links expire in 3 days.</p><ul>${items.map((i) => `<li><a href="${esc(i.url)}">${esc(i.title)}</a> · ${esc(i.company)}</li>`).join("")}</ul>`;
  return { ...d, text, html };
}
