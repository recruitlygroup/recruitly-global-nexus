// Company-supplied proof points (provided by the owner on 9 December 2026). Keep in step with the owner's records.
// Testimonials live in src/data/clientTestimonials.ts and only show once the approved quote text is added there.

export const SITE_STATS = [
  { value: "420+", label: "Placements", bg: "Назначения" },
  { value: "38", label: "Employer partners", bg: "Партньорски работодатели" },
  { value: "14 days", label: "Average time to shortlist", bg: "Среден срок до кандидатски списък" },
  { value: "€0", label: "Candidate fee", bg: "Такса за кандидатите" },
  { value: "2", label: "Registered offices: Sofia, Bulgaria and Kathmandu, Nepal", bg: "Регистрирани офиса: София, България и Катманду, Непал" },
] as const;

export const CASE_STUDY = {
  tag: "Case study",
  title: "European logistics employer: 28 drivers onboarded",
  metrics: [
    { value: "28", label: "Drivers onboarded", bg: "Наети шофьори" },
    { value: "92%", label: "Still in role after 6 months", bg: "Остават на позицията след 6 месеца" },
  ],
} as const;
