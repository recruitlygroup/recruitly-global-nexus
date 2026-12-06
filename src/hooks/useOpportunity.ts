import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { OpportunityFields } from "@/lib/opportunity";
import type { Terms } from "@/hooks/useJobBoard";

/** One published opportunity by slug, plus the country's standard terms as a fallback for logistics. */
export function useOpportunity(slug: string | undefined) {
  const [job, setJob] = useState<OpportunityFields | null>(null);
  const [terms, setTerms] = useState<Terms | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) { setLoading(false); return; }
    let live = true;
    setLoading(true);
    supabase.from("job_listings").select("*").eq("slug", slug).eq("publish_state", "published").maybeSingle().then(async ({ data }) => {
      if (!live) return;
      const row = (data as unknown as OpportunityFields) ?? null;
      setJob(row ? { ...row, languages: row.languages ?? [] } : null);
      if (row?.country) {
        const { data: t } = await supabase.from("job_terms").select("*").eq("country", row.country).maybeSingle();
        if (live) setTerms((t as Terms) ?? null);
      }
      if (live) setLoading(false);
    });
    return () => { live = false; };
  }, [slug]);

  return { job, terms, loading };
}
