import assert from "node:assert/strict";
import { nextStepFor, relatedPosts } from "../blogLinks";

const t = (name: string, fn: () => void) => { fn(); console.log("ok", name); };
t("employer guide -> request talent", () => assert.equal(nextStepFor({ title: "How to Hire Nepali Workers for Romania", tags: ["Employer Guides", "hire from Nepal"] }).primary.to, "/employers/request-talent"));
t("employer title without category", () => assert.equal(nextStepFor({ title: "7 Costly Mistakes Employers Make", tags: [] }).primary.to, "/employers/request-talent"));
t("study post that mentions hiring stays student", () => assert.equal(nextStepFor({ title: "Study in Slovakia: hiring after graduation", tags: ["Study in Slovakia"] }).primary.to, "/student-recruitment/slovakia"));
t("italy", () => assert.equal(nextStepFor({ title: "University of Padua Admission Guide", tags: ["Study in Italy"] }).primary.to, "/study-in-italy/deadlines"));
t("cee", () => assert.equal(nextStepFor({ title: "CEE result 2083 explained", tags: ["CEE Nepal"] }).primary.to, "/student-recruitment/india"));
t("australia employer", () => assert.equal(nextStepFor({ title: "Hiring electricians for Australia", tags: ["Construction Hiring"] }).secondary.to, "/australia"));
t("default", () => assert.equal(nextStepFor({ title: "Office update", tags: ["Announcements"] }).primary.to, "/contact"));
const all = [
  { id: "a", title: "Cost of Hiring Nepali Workers in Romania", tags: ["Employer Guides", "Romania"] },
  { id: "b", title: "Cost of Hiring Nepali Workers in Slovenia", tags: ["Employer Guides", "Slovenia"] },
  { id: "c", title: "Study in Italy basics", tags: ["Study in Italy"] },
  { id: "d", title: "Documents Checklist for Hiring Workers in Romania", tags: ["Employer Guides", "Romania"] },
];
t("related: same category/country first, excludes self", () => { const r = relatedPosts(all[0], all, 2).map((x) => x.id); assert.deepEqual(r, ["d", "b"]); });
t("related: no overlap -> empty", () => assert.deepEqual(relatedPosts({ id: "z", title: "Zzz", tags: ["None"] }, all), []));
