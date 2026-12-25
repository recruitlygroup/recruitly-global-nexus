// "Request this candidate". Saves through the same intake as the Request talent form (submit-hiring-request), with the candidate ID attached.
// WhatsApp and email are offered next to the form. If the database is unreachable the request is e-mailed to the team as a backup.
import { useState } from "react";
import { CheckCircle2, Loader2, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { emailHiringRequest, submitHiringRequest } from "@/lib/hiringSubmit";
import { requestMailto, requestWhatsApp, type CandidateVideo } from "@/lib/candidateVideos";
import type { Trade } from "@/data/candidateVideos";
import { trackLead } from "@/lib/analytics";

interface Props { video: CandidateVideo | null; trade: Trade; onClose: () => void }
const EMPTY = { company: "", contact: "", email: "", phone: "", country: "", count: "1", start: "", notes: "", honeypot: "" };
const today = () => new Date().toISOString().slice(0, 10);

const RequestModal = ({ video, trade, onClose }: Props) => {
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setErr(""); setF((p) => ({ ...p, [k]: e.target.value })); };
  const close = () => { setDone(false); setErr(""); onClose(); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!video) return;
    const count = Number.parseInt(f.count, 10);
    if (!f.company.trim() || !f.contact.trim() || !f.country.trim()) return setErr("Please fill in your company, your name and your country.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setErr("Please enter a valid email address.");
    if (!Number.isFinite(count) || count < 1 || count > 999) return setErr("Please enter how many people you need (1 or more).");
    setErr(""); setBusy(true);
    const details = { "Candidate ID": video.candidate_code, "Candidate first name": video.first_name, Trade: trade.name, "Start date": f.start || "Not given", "Requested from": window.location.pathname };
    const body = {
      source: "website" as const, companyName: f.company.trim(), contactName: f.contact.trim(), email: f.email.trim(), phone: f.phone.trim() || undefined,
      role: `${trade.singular} (candidate ${video.candidate_code})`, quantity: count, targetCountry: f.country.trim(), message: f.notes.trim() || undefined, details, honeypot: f.honeypot,
    };
    const r = await submitHiringRequest(body);
    if (r.ok) { trackLead("candidate_request"); setDone(true); setBusy(false); return; }
    if (r.validation) { setErr(r.error); setBusy(false); return; }
    // Database unreachable: send the team an email copy so the request is not lost.
    const sent = await emailHiringRequest(`Candidate request ${video.candidate_code} (${trade.singular})`, f.contact.trim(), {
      email: f.email.trim(), company: f.company.trim(), country: f.country.trim(), needed: String(count), start_date: f.start, candidate_id: video.candidate_code, trade: trade.name, phone: f.phone.trim(), notes: f.notes.trim(),
    });
    setBusy(false);
    if (sent) { trackLead("candidate_request"); setDone(true); } else { setErr("We could not send your request right now. Please use WhatsApp or email below."); toast.error("Request not sent"); }
  };

  return (
    <Dialog open={!!video} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto">
        {video && (
          <>
            <DialogHeader>
              <DialogTitle>Request candidate {video.candidate_code}</DialogTitle>
              <DialogDescription>{video.first_name}, {trade.singular.toLowerCase()}. Tell us about your company and we reply with availability and next steps.</DialogDescription>
            </DialogHeader>
            {done ? (
              <div className="space-y-4" role="status">
                <p className="flex gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />Thank you. We received your request for candidate {video.candidate_code} and will get back to you by email.</p>
                <Button type="button" className="w-full" onClick={close}>Close</Button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-3" noValidate>
                <div className="hidden" aria-hidden><label>Leave empty<input tabIndex={-1} autoComplete="off" value={f.honeypot} onChange={set("honeypot")} /></label></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1"><Label htmlFor="rq-company">Company</Label><Input id="rq-company" autoComplete="organization" value={f.company} onChange={set("company")} maxLength={200} required /></div>
                  <div className="space-y-1"><Label htmlFor="rq-contact">Your name</Label><Input id="rq-contact" autoComplete="name" value={f.contact} onChange={set("contact")} maxLength={100} required /></div>
                  <div className="space-y-1"><Label htmlFor="rq-email">Email</Label><Input id="rq-email" type="email" autoComplete="email" value={f.email} onChange={set("email")} maxLength={255} required /></div>
                  <div className="space-y-1"><Label htmlFor="rq-phone">Phone or WhatsApp <span className="text-muted-foreground">(optional)</span></Label><Input id="rq-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} maxLength={40} /></div>
                  <div className="space-y-1"><Label htmlFor="rq-country">Country of work</Label><Input id="rq-country" value={f.country} onChange={set("country")} maxLength={120} required /></div>
                  <div className="space-y-1"><Label htmlFor="rq-count">Number needed</Label><Input id="rq-count" type="number" inputMode="numeric" min={1} max={999} value={f.count} onChange={set("count")} required /></div>
                </div>
                <div className="space-y-1"><Label htmlFor="rq-start">Start date <span className="text-muted-foreground">(optional)</span></Label><Input id="rq-start" type="date" min={today()} value={f.start} onChange={set("start")} /></div>
                <div className="space-y-1"><Label htmlFor="rq-notes">Notes <span className="text-muted-foreground">(optional)</span></Label><Textarea id="rq-notes" rows={3} value={f.notes} onChange={set("notes")} maxLength={3000} /></div>
                {err && <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900" role="alert">{err}</p>}
                <Button type="submit" className="w-full" disabled={busy}>{busy && <Loader2 className="animate-spin" aria-hidden />}Send request</Button>
              </form>
            )}
            <div className="border-t border-border pt-4">
              <p className="mb-2 text-sm text-muted-foreground">Prefer to talk? Quote ID {video.candidate_code}.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button asChild variant="secondary"><a href={requestWhatsApp(video, trade.singular, f.company.trim())} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden />WhatsApp +977 974 320 8282</a></Button>
                <Button asChild variant="secondary"><a href={requestMailto(video, trade.singular)}><Mail aria-hidden />Email info@recruitlygroup.com</a></Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
export default RequestModal;
