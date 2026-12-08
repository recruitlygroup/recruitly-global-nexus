import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSEO } from "@/hooks/useSEO";

// Landing page for the link in the "please confirm your email" message. A button (not the page load) does the
// confirming, so email security scanners that pre-open links cannot subscribe anyone by accident.
const ConfirmEmail = () => {
  useSEO({ title: "Confirm your email | Recruitly Group", description: "Confirm that you want to receive updates from Recruitly Group.", canonicalUrl: "https://www.recruitlygroup.com/confirm-email", noIndex: true });
  const [params] = useSearchParams();
  const token = params.get("t") ?? "";
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");

  const confirm = async () => {
    setState("busy");
    try {
      const { data, error } = await supabase.functions.invoke("email-subscription", { body: { confirm: token } });
      setState(!error && data?.ok ? "done" : "failed");
    } catch { setState("failed"); }
  };

  return (
    <main className="mx-auto max-w-lg px-4 py-20 text-center">
      {state === "done" ? (
        <>
          <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-600" aria-hidden="true" />
          <h1 className="mb-2 text-2xl font-bold">You're subscribed</h1>
          <p className="mb-6 text-muted-foreground">Thank you. We'll send you updates matched to your interests. Every email has an unsubscribe link.</p>
          <Link to="/" className="font-semibold text-primary underline">Back to the homepage</Link>
        </>
      ) : state === "failed" || token.length < 20 ? (
        <>
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-amber-500" aria-hidden="true" />
          <h1 className="mb-2 text-2xl font-bold">This link is not valid</h1>
          <p className="mb-6 text-muted-foreground">It may have expired or already been used. You can sign up again from any of our tools.</p>
          <Link to="/" className="font-semibold text-primary underline">Back to the homepage</Link>
        </>
      ) : (
        <>
          <h1 className="mb-2 text-2xl font-bold">Confirm your email</h1>
          <p className="mb-6 text-muted-foreground">Click the button to confirm that you want study-abroad updates from Recruitly Group.</p>
          <button type="button" onClick={confirm} disabled={state === "busy"} className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-bold text-primary-foreground disabled:opacity-60">
            {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Yes, send me updates
          </button>
        </>
      )}
    </main>
  );
};
export default ConfirmEmail;
