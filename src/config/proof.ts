// src/config/proof.ts — real proof points shown on /intern-recruitment (ProofStrip).
// Add an entry ONLY when it is true and you can show evidence if asked.
// While this list is empty, the "Hosts and partners" block is hidden automatically.
//
// Example entries (delete the // to use):
//   { name: "Hotel Example, Crete", detail: "Host for the 2027 Season, 4-star resort" },
//   { name: "Example Hotel Management College, Kathmandu", detail: "MoU signed" },
export type ProofItem = { name: string; detail: string };

export const PROOF_ITEMS: ProofItem[] = [
  // add real hosts / partner colleges / signed MoUs here
];
