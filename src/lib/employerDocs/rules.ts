// Figures the validators use. Each carries its source and the date it was checked. Update here, never inline.
export const RULES = {
  /** Statutory gross monthly minimum wage, 2026 (KPMG flash alert 2026-050; WageIndicator citing the Official Gazette of 30 Jan 2026). */
  minimumWageEUR: { year: 2026, amount: 1481.88, checked: "2026-12-20" },
  /** First single permit: length of the contract, never more than 2 years (Employment Service of Slovenia, single permit page). */
  firstPermitMaxMonths: 24,
  /** Probation: ZDR-1 allows at most six months, with exceptions set by law (Novak, "Poskusno delo", Delavci in delodajalci 1/2010). */
  probationMaxMonths: 6,
  /** Fixed-term work for the same job is limited to two years unless the law gives an exception (SPOT portal, employment contract page). */
  fixedTermSameJobMaxMonths: 24,
} as const;
