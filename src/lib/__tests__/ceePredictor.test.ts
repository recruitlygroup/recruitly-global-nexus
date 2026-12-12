import { describe, expect, it } from "vitest";
import { categoryLabel, NO_CATEGORY, parseCategoryLabel, predict, quotaIds, type Category } from "@/lib/ceePredictor";

const cat = (c: Partial<Category>): Category => ({ ...NO_CATEGORY, ...c });

describe("reservation quotas", () => {
  it("gives Open merit only when nothing is ticked", () => {
    expect(quotaIds(NO_CATEGORY)).toEqual(["open"]);
    expect(categoryLabel(NO_CATEGORY)).toBe("Open");
  });
  it("does not hand combined quotas to people who do not meet both conditions", () => {
    expect(quotaIds(cat({ groups: ["Dalit"] }))).not.toContain("dalit_female"); // male Dalit
    expect(quotaIds(cat({ groups: ["Madhesi"] }))).not.toContain("madhesi_dalit"); // Madhesi, not Dalit
    expect(quotaIds(cat({ groups: ["Muslim"] }))).not.toContain("muslim_female");
  });
  it("adds combined quotas when both hold, and lets several groups stack", () => {
    expect(quotaIds(cat({ female: true, groups: ["Dalit"] }))).toEqual(expect.arrayContaining(["female", "dalit", "dalit_female"]));
    expect(quotaIds(cat({ groups: ["Madhesi", "Dalit"] }))).toEqual(expect.arrayContaining(["madhesi", "dalit", "madhesi_dalit"]));
    const q = quotaIds(cat({ female: true, groups: ["Janajati", "Backward Area"] }));
    expect(q).toEqual(expect.arrayContaining(["open", "female", "janajati", "backward_area"]));
    expect(categoryLabel(cat({ female: true, groups: ["Janajati", "Backward Area"] }))).toBe("Female + Janajati + Backward Area");
  });
  it("foreign nationals get Open merit only", () => {
    expect(quotaIds(cat({ foreign: true, female: true, groups: ["Dalit"] }))).toEqual(["open"]);
  });
  it("more groups never lower the chance, and a male Dalit scores below a female Dalit at the same rank", () => {
    const top = (c: Category) => Math.max(...predict("MBBS", 4500, true, c, "Scholarship Only").quotas.map((r) => r.probability));
    expect(top(cat({ groups: ["Dalit"] }))).toBeLessThan(top(cat({ female: true, groups: ["Dalit"] })));
    expect(top(cat({ female: true, groups: ["Dalit", "Janajati"] }))).toBeGreaterThanOrEqual(top(cat({ female: true })));
  });
});

describe("real admission history", () => {
  it("BSc Nursing rank 553, open merit, scholarship only is a HIGH chance (BS 2082 open scholarship reached rank 927)", () => {
    const p = predict("BSc Nursing", 553, true, NO_CATEGORY, "Scholarship Only");
    expect(p.overall).toBe("high");
    expect(p.quotas[0].id).toBe("open");
    expect(p.quotas[0].lowest).toEqual([927, 752, 681]);
    const pokhara = p.scholarship.find((c) => c.college.id === "pokhara_nursing")!;
    expect(pokhara.closing[0]).toBe(556);
    expect(pokhara.tier).toBe("high");
    const maharajgunj = p.scholarship.find((c) => c.college.id === "iom_nursing")!;
    expect(maharajgunj.closing[0]).toBe(509);
    expect(maharajgunj.probability).toBeLessThan(pokhara.probability);
  });
  it("uses real quota ranks for all three programmes", () => {
    for (const prog of ["MBBS", "BDS", "BSc Nursing"] as const) {
      const p = predict(prog, 300, true, NO_CATEGORY, "Flexible / India & Abroad Options");
      expect(p.quotas.length).toBe(1); // Open only
      expect(p.paying.length).toBeGreaterThan(10);
    }
  });
  it("a rank beyond every cut-off is low everywhere", () => {
    const p = predict("MBBS", 9000, true, NO_CATEGORY, "Flexible / India & Abroad Options");
    expect(p.overall).toBe("low");
  });
  it("paying colleges rank by the last rank they admitted", () => {
    const p = predict("MBBS", 700, true, NO_CATEGORY, "Flexible / India & Abroad Options");
    const iom = p.paying.find((c) => c.college.id === "iom")!;
    expect(iom.closing).toEqual([516, 485, 554]);
    const janaki = p.paying.find((c) => c.college.id === "janaki")!;
    expect(janaki.tier).toBe("high");
  });
});

describe("parseCategoryLabel", () => {
  it("reads old single labels and new combined labels", () => {
    expect(parseCategoryLabel("Open")).toEqual({ female: false, groups: [] });
    expect(parseCategoryLabel("Female")).toEqual({ female: true, groups: [] });
    expect(parseCategoryLabel("Female + Janajati + Backward Area")).toEqual({ female: true, groups: ["Janajati", "Backward Area"] });
    expect(parseCategoryLabel("Foreign").foreign).toBe(true);
  });
});
