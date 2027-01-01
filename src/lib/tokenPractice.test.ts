import { describe, expect, it } from "vitest";
import { DOCUMENTS, EMPTY_ENTRY, QUESTIONS, checkEntry } from "./tokenPractice";

const good = { surname: "SAMPLE", givenNames: "TEST PERSON", passport: "PA1234567", passportAgain: "PA1234567", dob: "2004-05-01", expiry: "2032-01-01", email: "test@example.com", emailAgain: "test@example.com", phone: "+977 9800000000" };
const answers = Object.fromEntries(QUESTIONS.map((q) => [q.key, q.answer]));
const docs = Object.fromEntries(DOCUMENTS.map((d) => [d.key, true]));
const keys = (patch: object) => checkEntry({ ...good, ...patch }, answers, docs, "2027-01-01").map((m) => m.key);

describe("checkEntry", () => {
  it("passes a clean entry", () => expect(keys({})).toEqual([]));
  it("finds typing mistakes", () => {
    expect(keys({ surname: "Sample " })).toEqual(["surname_space"]);
    expect(keys({ passportAgain: "PA1234568" })).toEqual(["passport_match"]);
    expect(keys({ email: "a@gmial.com", emailAgain: "a@gmial.com" })).toEqual(["email_typo"]);
    expect(keys({ dob: "2061-01-01" })).toEqual(["dob_range"]);
    expect(keys({ expiry: "2027-03-01" })).toEqual(["expiry_soon"]);
  });
  it("lists everything for an empty form", () => {
    expect(checkEntry(EMPTY_ENTRY, {}, {}, "2027-01-01").length).toBeGreaterThan(QUESTIONS.length + DOCUMENTS.length);
  });
});
