// submit-intent-lead: server-side intake for small website sign-ups that were writing straight to intent_leads from the
// browser (blocked by RLS, so they were silently lost): the site message widget, the /learn class enquiry form and the /intern-in-nepal application.
// Validates, rate-limits, writes with the service role and raises a staff alert.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d[\d\s-]{6,16}$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max + 1) : "");

const hits = new Map<string, { n: number; reset: number }>();
const limited = (ip: string) => {
  const now = Date.now(), r = hits.get(ip);
  if (!r || now > r.reset) { hits.set(ip, { n: 1, reset: now + 3_600_000 }); return false; }
  return ++r.n > 10;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(ip)) return json({ error: "Too many requests. Please try again later." }, 429);
    const b = await req.json();
    if (typeof b.honeypot === "string" && b.honeypot.trim()) return json({ success: true });
    const bad = (m: string) => json({ error: m }, 400);
    const source = str(b.source, 40);
    const email = str(b.email, 255), phone = str(b.phone, 40), name = str(b.fullName, 120);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const alert = (title: string, body: string) =>
      db.from("staff_alerts").insert({ kind: "lead", title: title.slice(0, 120), body: body.slice(0, 300), link: "/admin-recruitly-secure" }).then(() => {}, () => {});

    if (source === "message_widget") {
      const message = str(b.message, 500), contact = str(b.contact, 255);
      if (!message) return bad("Please enter a message.");
      if (message.length > 500) return bad("Message is too long.");
      const { error } = await db.from("intent_leads").insert({
        full_name: name || null, email: EMAIL_RE.test(contact) ? contact : null, phone: !EMAIL_RE.test(contact) && PHONE_RE.test(contact) ? contact : null,
        intent_query: message, route: "Unknown", confidence_score: 1, detected_keywords: [], metadata: { source, contact },
      });
      if (error) { console.error("intent lead insert failed:", error.message); return json({ error: "We could not send your message. Please use WhatsApp." }, 500); }
      await alert("New website message", `${name || "Visitor"}${contact ? " (" + contact + ")" : ""}: ${message}`);
      return json({ success: true });
    }

    if (source === "class_enquiry") {
      const course = str(b.course, 30), interest = str(b.interest, 80), level = str(b.level, 60), mode = str(b.mode, 30), note = str(b.note, 300);
      if (name.length < 2 || name.length > 120) return bad("Please enter your name.");
      if (!PHONE_RE.test(phone)) return bad("Please enter a valid mobile number.");
      if (email && !EMAIL_RE.test(email)) return bad("That email address does not look right.");
      if (!course || !interest) return bad("Please choose a course.");
      if (b.consent !== true) return bad("Consent is required.");
      const { error } = await db.from("intent_leads").insert({
        full_name: name, email: email || null, phone,
        intent_query: `${course} class enquiry: ${interest}${level ? " | " + level : ""} | ${mode}${note ? " | " + note : ""}`.slice(0, 500),
        route: "B2C_Student", confidence_score: 1, detected_keywords: ["class", course.toLowerCase()],
        metadata: { source: `learn-${course.toLowerCase()}`, interest, level, mode, note, consent_to_contact: true, consent_at: new Date().toISOString() },
      });
      if (error) { console.error("class enquiry insert failed:", error.message); return json({ error: "We could not save your enquiry. Please use WhatsApp." }, 500); }
      await alert(`New ${course} class enquiry`, `${name} (${phone}): ${interest}${level ? " | " + level : ""} | ${mode}`);
      return json({ success: true });
    }
    if (source === "nepal_intern") {
      // Inbound: European/foreign students looking for an internship placement in Nepal.
      const country = str(b.country, 60), university = str(b.university, 120);
      const field = str(b.field, 100), level = str(b.level, 40), duration = str(b.duration, 40), start = str(b.start, 40);
      const sector = str(b.sector, 60), agreement = str(b.agreement, 60), note = str(b.note, 400);
      if (name.length < 2 || name.length > 120) return bad("Please enter your name.");
      if (!EMAIL_RE.test(email)) return bad("Please enter a valid email address.");
      if (phone && !PHONE_RE.test(phone)) return bad("That phone number does not look right.");
      if (!university || !field) return bad("Please tell us your university and field of study.");
      if (b.consent !== true) return bad("Consent is required.");
      const { error } = await db.from("intent_leads").insert({
        full_name: name, email, phone: phone || null,
        intent_query: `Nepal internship: ${field} | ${university} | ${level} | ${duration} | start ${start} | ${sector}${note ? " | " + note : ""}`.slice(0, 500),
        route: "B2C_Student", confidence_score: 1, detected_keywords: ["internship", "nepal", "inbound"],
        metadata: { source: "intern-in-nepal", country, university, field, level, duration, start, sector, agreement, note, consent_to_contact: true, consent_at: new Date().toISOString() },
      });
      if (error) { console.error("nepal intern insert failed:", error.message); return json({ error: "We could not save your application. Please email us instead." }, 500); }
      await alert("New Nepal internship application", `${name} (${email}) from ${country || "?"}: ${field} at ${university} | ${duration} | start ${start}`);
      return json({ success: true });
    }

    if (source === "nepal_intern_host") {
      // Organisations in Nepal offering internship placements to foreign students.
      const org = str(b.org, 120), orgType = str(b.orgType, 60), city = str(b.city, 80), contact = str(b.contact, 120), role = str(b.role, 200);
      const count = str(b.count, 10), duration = str(b.duration, 60), language = str(b.language, 60), support = str(b.support, 60), note = str(b.note, 400);
      if (org.length < 2) return bad("Please enter your organisation name.");
      if (contact.length < 2) return bad("Please enter a contact person.");
      if (!EMAIL_RE.test(email)) return bad("Please enter a valid email address.");
      if (phone && !PHONE_RE.test(phone)) return bad("That phone number does not look right.");
      if (!role) return bad("Please tell us what interns would do.");
      if (b.consent !== true) return bad("Consent is required.");
      const { error } = await db.from("intent_leads").insert({
        full_name: contact, email, phone: phone || null,
        intent_query: `Nepal internship host: ${org} (${orgType}) in ${city} | ${count} intern(s) | ${duration} | ${role}${note ? " | " + note : ""}`.slice(0, 500),
        route: "B2B_Employer", confidence_score: 1, detected_keywords: ["internship", "nepal", "host"],
        metadata: { source: "intern-host-nepal", org, orgType, city, contact, role, count, duration, language, support, note, consent_to_contact: true, consent_at: new Date().toISOString() },
      });
      if (error) { console.error("nepal intern host insert failed:", error.message); return json({ error: "We could not save your details. Please email us instead." }, 500); }
      await alert("New internship host in Nepal", `${org} (${orgType}, ${city}): ${count} intern(s) | ${role}`);
      return json({ success: true });
    }

    if (source === "application_support") {
      // Optional paid help for students who apply on their own. No payment is taken here.
      const service = str(b.service, 60), country = str(b.country, 60), stage = str(b.stage, 60), score = str(b.score, 3), note = str(b.note, 300);
      if (name.length < 2 || name.length > 120) return bad("Please enter your name.");
      if (!PHONE_RE.test(phone)) return bad("Please enter a valid mobile number.");
      if (email && !EMAIL_RE.test(email)) return bad("That email address does not look right.");
      if (!service) return bad("Please choose the help you want.");
      if (b.consent !== true) return bad("Consent is required.");
      const { error } = await db.from("intent_leads").insert({
        full_name: name, email: email || null, phone,
        intent_query: `Application support: ${service} | ${country || "country not given"} | ${stage}${score ? " | WiseScore " + score : ""}${note ? " | " + note : ""}`.slice(0, 500),
        route: "B2C_Student", confidence_score: 1, detected_keywords: ["application support", "self-applicant"],
        metadata: { source: "application-support", service, country, stage, score, note, consent_to_contact: true, consent_at: new Date().toISOString() },
      });
      if (error) { console.error("application support insert failed:", error.message); return json({ error: "We could not save your request. Please use WhatsApp." }, 500); }
      await alert("New application support request", `${name} (${phone}): ${service} | ${country || "?"} | ${stage}`);
      return json({ success: true });
    }

    return bad("Unsupported form");
  } catch (e) {
    console.error("submit-intent-lead error:", e);
    return json({ error: "Invalid request" }, 400);
  }
});
