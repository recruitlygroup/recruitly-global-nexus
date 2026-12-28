import { describe, it, expect, vi } from "vitest";

const tables: Record<string, unknown[]> = {
  universities: [
    { id: "a", university_name: "Top Ranked University", country: "Italy", wisescore_rank: 1 },
    { id: "b", university_name: "Science University", country: "Italy", wisescore_rank: 9 },
    { id: "c", university_name: "Humanities University", country: "Italy", wisescore_rank: 2 },
  ],
  university_programs: [
    { id: "1", university_id: "a", course_name: "Data Science", level: "Master" },
    { id: "2", university_id: "b", course_name: "Environmental Change", department: "Environmental Science", level: "Master" },
    { id: "3", university_id: "c", course_name: "Environmental Humanities", level: "Master" },
  ],
};
vi.mock("@/integrations/supabase/client", () => {
  const query = (table: string) => {
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "neq", "in", "or", "order", "limit"]) q[m] = () => q;
    q.maybeSingle = async () => ({ data: null });
    q.then = (ok: (v: unknown) => unknown) => ok({ data: tables[table] ?? [], error: null });
    return q;
  };
  return { supabase: { from: query } };
});

import { fetchRecommendations, matchStrength, EMPTY_FORM, FALLBACK_DEMOGRAPHICS, computeScore } from "../engine";

const form = { ...EMPTY_FORM, destination: "Italy", degree: "master", highestEducation: "4yr-bachelor", stream: "natural-science", program: "enviro-science" };

describe("course-first recommendations", () => {
  it("shows only universities that teach the subject, best match first", async () => {
    const recs = await fetchRecommendations(form, computeScore(form, FALLBACK_DEMOGRAPHICS[1]));
    expect(recs.map((r) => r.name)).toEqual(["Science University", "Humanities University"]);
    expect(recs.every((r) => r.program)).toBe(true);
  });
  it("matches whole words only", () => {
    expect(matchStrength({ course_name: "Environmental Humanities" }, "Human Resources")).toBe(0);
  });
});
