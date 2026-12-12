import { describe, expect, it } from "vitest";
import { categoryLabel, NO_CATEGORY, predict, quotaIds, type Category } from "@/lib/ceePredictor";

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
    const top = (c: Category) => Math.max(...predict("MBBS", 4500, true, c, "Scholarship Only").scholarship.map((r) => r.probability));
    expect(top(cat({ groups: ["Dalit"] }))).toBeLessThan(top(cat({ female: true, groups: ["Dalit"] })));
    expect(top(cat({ female: true, groups: ["Dalit", "Janajati"] }))).toBeGreaterThanOrEqual(top(cat({ female: true })));
  });
});
