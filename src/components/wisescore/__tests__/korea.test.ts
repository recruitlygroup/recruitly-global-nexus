import { describe, expect, it } from "vitest";
import { awardsFor, checkKorea, type KoreaInput } from "../korea/logic";

const base: KoreaInput = { goal: "bachelor", education: "grade-12", age: 19, gradeScale: "gpa", grade: 3.2, topik: 0, ielts: null, fundsUsd: 20000 };

describe("Korea eligibility", () => {
  it("sends a student without language scores to D-4-1 first", () => {
    const r = checkKorea(base);
    expect(r.verdict).toBe("language-first");
    expect(r.visa).toBe("D-4-1");
    expect(r.awards).toEqual([]);
  });
  it("allows D-2 with IELTS 5.5 or TOPIK 3", () => {
    expect(checkKorea({ ...base, ielts: 5.5 }).visa).toBe("D-2");
    expect(checkKorea({ ...base, topik: 3 }).verdict).toBe("eligible");
  });
  it("gives the top tier for TOPIK 6, best first", () => {
    const a = awardsFor({ topik: 6, ielts: null });
    expect(a.length).toBe(5);
    expect(a[0].tier.pct).toBe(100);
  });
  it("matches IELTS tiers and skips universities without them", () => {
    const a = awardsFor({ topik: 0, ielts: 6.5 });
    expect(a.find((x) => x.university.name === "Sejong University")?.tier.pct).toBe(50);
    expect(a.some((x) => x.university.name.startsWith("Korea University"))).toBe(false);
  });
  it("applies GKS age and grade rules", () => {
    expect(checkKorea(base).gks.status).toBe("pass");
    expect(checkKorea({ ...base, age: 25 }).gks.status).toBe("fail");
    expect(checkKorea({ ...base, grade: 2.5 }).gks.status).toBe("check");
  });
  it("needs a Bachelor's for a Master's", () => {
    expect(checkKorea({ ...base, goal: "master", topik: 4 }).verdict).toBe("not-yet");
  });
});
