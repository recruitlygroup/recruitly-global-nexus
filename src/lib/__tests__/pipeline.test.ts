import assert from "node:assert/strict";
import { ALL_STATUSES, STAGES, isTerminal, newTrackingCode, normalizeStage, stageIndex, stageLabel } from "../pipeline";

const t = (name: string, fn: () => void) => { fn(); console.log("ok", name); };
t("legacy pcc_applied maps to documents", () => { assert.equal(normalizeStage("pcc_applied"), "documents"); assert.equal(stageLabel("pcc_applied"), "Documents"); });
t("existing statuses are all valid stages or terminals", () => { for (const s of ["pending", "interview_scheduled", "rejected", "placed", "withdrawn"]) assert.ok(ALL_STATUSES.includes(s), s); });
t("order: applied first, deployed last", () => { assert.equal(stageIndex("pending"), 0); assert.equal(stageIndex("placed"), STAGES.length - 1); });
t("terminal detection", () => { assert.ok(isTerminal("rejected")); assert.ok(!isTerminal("visa")); });
t("unknown status keeps its own label", () => assert.equal(stageLabel("custom"), "custom"));
t("tracking code: 8 chars, no look-alikes, varies", () => {
  const codes = new Set(Array.from({ length: 200 }, () => newTrackingCode()));
  assert.ok(codes.size > 195);
  for (const c of codes) assert.match(c, /^[A-HJ-NP-Z2-9]{8}$/);
});
