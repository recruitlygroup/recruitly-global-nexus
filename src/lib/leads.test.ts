import { describe, expect, it } from "vitest";
import { message, waNumber } from "./leads";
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
  it("counts only decided files", () => {
    expect(successRates([{ country: "Italy", visa_status: "approved" }, { country: "Italy", visa_status: "refused" }, { country: "Italy", visa_status: "applied" }]))
      .toEqual([{ country: "Italy", approved: 1, refused: 1, rate: 50 }]);
  });
});
