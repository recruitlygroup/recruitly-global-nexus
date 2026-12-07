import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { EmployerAccount } from "@/lib/employerOpp";

/** Session + the employer account row. If the person signed up while email confirmation was pending, the account row is created on first sign-in from their sign-up details. */
export function useEmployerAccount() {
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<EmployerAccount | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const u = session?.user ?? null;
    setUser(u);
    if (!u) { setAccount(null); setLoading(false); return; }
    const db = supabase as any;
    let { data } = await db.from("employer_accounts").select("*").eq("user_id", u.id).maybeSingle();
    const m = (u.user_metadata ?? {}) as Record<string, string>;
    if (!data && m.employer_company) {
      await db.from("employer_accounts").insert({ user_id: u.id, company_name: m.employer_company, account_type: m.employer_type === "agency" ? "agency" : "employer", country: m.employer_country || null, contact_name: m.employer_contact || null, phone: m.employer_phone || null });
      ({ data } = await db.from("employer_accounts").select("*").eq("user_id", u.id).maybeSingle());
    }
    setAccount((data as EmployerAccount) ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { void load(); });
    return () => subscription.unsubscribe();
  }, [load]);

  const signOut = async () => { await supabase.auth.signOut(); setAccount(null); setUser(null); };
  return { user, account, loading, reload: load, signOut };
}
