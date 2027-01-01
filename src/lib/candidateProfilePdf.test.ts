import { describe, expect, it, vi } from "vitest";
import { writeFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { candidateProfilePdf } from "./candidateProfilePdf";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

describe("candidate profile PDF", () => {
  it("makes one page per candidate and copes with non-Latin text", async () => {
    const v = { id: "1", candidate_code: "NP-NAIL-000", first_name: "Asha", trade: "nail-technicians", specialties: ["gel", "nail-art"], experience_years: 3, availability: "available" as const, youtube_id: "abc123def45", is_vertical: true };
    const bytes = await candidateProfilePdf([v, { ...v, id: "2", first_name: "Bina" }], "Example Salon नेपाल");
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
    if (process.env.PDF_OUT) writeFileSync(process.env.PDF_OUT, bytes);
  });
});
