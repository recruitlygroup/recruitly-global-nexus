// supabase/functions/opportunity-review/index.ts
// Backs the page staff reach from the "waiting for your decision" links in the alert digest.
//   { action: "preview", token }                                   -> summary of the opportunity
//   { action: "decide", token, decision, ref?, note? }              -> approve / changes_requested / rejected
// Secret: OPP_REVIEW_SECRET (any long random string). Deploy with verify_jwt = false; the signed token is the credential.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";
import { verifyToken } from "./token.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const secret = Deno.env.get("OPP_REVIEW_SECRET");
  if (!secret) return json({ error: "Not configured" }, 500);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const id = await verifyToken(secret, String(body.token ?? ""));
  if (!id) return json({ error: "This link is not valid or has expired." }, 403);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  if (body.action === "preview") {
    const { data: o } = await supabase.from("employer_opportunities")
      .select("id,status,job_title,country,category,opportunity_type,summary,description,vacancies,salary_display,salary_min,salary_max,salary_currency,contract_period,deadline,message_to_staff,owner_id")
      .eq("id", id).maybeSingle();
    if (!o) return json({ error: "Opportunity not found." }, 404);
    const { data: a } = await supabase.from("employer_accounts").select("company_name,country,contact_name").eq("user_id", o.owner_id).maybeSingle();
    const { owner_id: _drop, ...opp } = o;
    return json({ opportunity: opp, employer: a ?? null });
  }

  if (body.action === "decide") {
    const decision = body.decision === "approve" ? "approve" : body.decision === "changes_requested" ? "changes_requested" : body.decision === "rejected" ? "rejected" : "";
    if (!decision) return json({ error: "Bad decision" }, 400);
    const ref = String(body.ref ?? "").slice(0, 200), note = String(body.note ?? "").slice(0, 2000);
    if (decision === "approve" && !ref.trim()) return json({ error: "Enter the demand letter / authorisation reference." }, 400);
    if (decision !== "approve" && !note.trim()) return json({ error: "Write a note for the employer." }, 400);
    const { error } = await supabase.rpc("review_opportunity_via_link", { p_id: id, p_decision: decision, p_ref: ref, p_note: note });
    if (error) { console.error("review failed:", error.message); return json({ error: error.message }, 409); }
    return json({ ok: true, decision });
  }
  return json({ error: "Bad request" }, 400);
});
