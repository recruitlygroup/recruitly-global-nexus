import { describe, expect, it } from "vitest";
import { groupByPerson, message, waNumber } from "./leads";
import { successRates } from "./studentFiles";

describe("follow-up helpers", () => {
  it("builds WhatsApp numbers", () => {
    expect(waNumber("9800000000")).toBe("9779800000000");
    expect(waNumber("+977 980-0000000")).toBe("9779800000000");
    expect(waNumber("123")).toBeNull();
  });
  it("greets by first name", () => {
    expect(message({ source: "wisescore", id: "1", name: "Asha Test", phone: "", email: "", topic: "Italy", at: "" }, "en")).toContain("Hello Asha,");
  });
  it("shows one person once", () => {
    const base = { name: "Asha", email: "", source: "wisescore" as const };
    const people = groupByPerson([{ ...base, id: "1", phone: "9800000000", topic: "Germany", at: "2027-01-01" }, { ...base, id: "2", phone: "+977 9800000000", topic: "Austria", at: "2026-12-01" }]);
    expect(people).toHaveLength(1);
    expect(people[0].entries).toHaveLength(2);
    expect(people[0].topic).toBe("Germany, Austria");
  });
  it("counts only decided files", () => {
    expect(successRates([{ country: "Italy", visa_status: "approved" }, { country: "Italy", visa_status: "refused" }, { country: "Italy", visa_status: "applied" }]))
      .toEqual([{ country: "Italy", approved: 1, refused: 1, rate: 50 }]);
  });
});
