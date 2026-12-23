// Data access for the candidate video showcase. Reads only published rows (enforced by RLS), a page at a time.
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// The generated Database type does not know the new table yet, so use an untyped handle and type the rows ourselves.
const db = supabase as unknown as SupabaseClient;

export interface CandidateVideo {
  id: string;
  candidate_code: string;
  first_name: string;
  trade: string;
  specialties: string[];
  /** null when not stated. */
  experience_years: number | null;
  availability: "available" | "placed";
  youtube_id: string;
  /** Vertical (9:16) video such as a YouTube Short: shown in a tall player. */
  is_vertical: boolean;
}

export interface VideoFilters { minYears: number; availableOnly: boolean; specialties: string[] }
export const PAGE_SIZE = 12;
const COLUMNS = "id,candidate_code,first_name,trade,specialties,experience_years,availability,youtube_id,is_vertical";

export async function fetchVideos(trade: string, f: VideoFilters, page: number): Promise<{ rows: CandidateVideo[]; total: number }> {
  let q = db.from("candidate_videos").select(COLUMNS, { count: "exact" }).eq("trade", trade);
  if (f.minYears > 0) q = q.gte("experience_years", f.minYears);
  if (f.availableOnly) q = q.eq("availability", "available");
  if (f.specialties.length) q = q.overlaps("specialties", f.specialties);
  // Available candidates first, then the ones the team pinned, then newest.
  const from = page * PAGE_SIZE;
  const { data, count, error } = await q
    .order("availability", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as CandidateVideo[], total: count ?? 0 };
}

export async function fetchTradeCounts(): Promise<Record<string, { total: number; available: number }>> {
  const { data, error } = await db.rpc("candidate_video_counts");
  if (error) throw new Error(error.message);
  const out: Record<string, { total: number; available: number }> = {};
  for (const r of (data ?? []) as { trade: string; total: number; available: number }[]) out[r.trade] = { total: Number(r.total), available: Number(r.available) };
  return out;
}

export const yearsLabel = (y: number | null) => (y == null ? "" : y <= 0 ? "Less than 1 year" : y === 1 ? "1 year experience" : `${y} years experience`);

export const requestWhatsApp = (v: Pick<CandidateVideo, "candidate_code" | "first_name">, tradeSingular: string, company = "") =>
  `https://wa.me/9779743208282?text=${encodeURIComponent(`Hello Recruitly Group, I would like to request candidate ${v.candidate_code} (${v.first_name}, ${tradeSingular.toLowerCase()}) from your video page.${company ? ` Company: ${company}.` : ""}`)}`;

export const requestMailto = (v: Pick<CandidateVideo, "candidate_code" | "first_name">, tradeSingular: string) =>
  `mailto:info@recruitlygroup.com?subject=${encodeURIComponent(`Candidate request ${v.candidate_code}`)}&body=${encodeURIComponent(`Hello,\n\nI would like to request candidate ${v.candidate_code} (${v.first_name}, ${tradeSingular.toLowerCase()}).\n\nCompany:\nCountry:\nNumber of people needed:\nStart date:\n`)}`;
