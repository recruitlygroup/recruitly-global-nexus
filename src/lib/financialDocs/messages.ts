// Fixed wording used by the library (banners, notices, checklist headings). UI labels live in i18n.ts.
import type { L, Lang } from "./types";

export const pick = (l: L | undefined, lang: Lang): string => (l ? (lang === "ne" ? l.ne ?? l.en : l.en) : "");

export const M = {
  unverifiedBanner: (country: string, lang: Lang) => lang === "ne"
    ? `${country} का नियमहरू आधिकारिक स्रोतसँग प्रमाणित गरिएका छैनन्; यो नतिजा तयारीका लागि मार्गदर्शन मात्र हो।`
    : `Rules for ${country} are not verified against the official source; this output is a preparation guide only.`,
  amountsYearBanner: (year: number, lang: Lang) => lang === "ne" ? `${year} का रकमहरू अझै पुष्टि भएका छैनन्।` : `${year} amounts not yet confirmed.`,
  genuineFunds: { en: "Funds must be genuine, with a documented source. Do not borrow, move or park money only to show it on a statement. Authorities check where the money came from, and false information can lead to refusal of the application.",
    ne: "रकम वास्तविक र स्रोत कागजातबाट प्रमाणित हुनुपर्छ। बैंक स्टेटमेन्टमा देखाउनका लागि मात्र पैसा सापटी लिने, सारिने वा अस्थायी राख्ने नगर्नुहोस्। निकायले रकमको स्रोत जाँच गर्छन्, र गलत जानकारी दिए आवेदन अस्वीकृत हुन सक्छ।" } as L,
  notOfficial: { en: "These documents are templates for the ward office or the signer. They are not official until issued, signed and stamped by the authority or declarant.",
    ne: "यी कागजातहरू वडा कार्यालय वा हस्ताक्षरकर्ताका लागि नमूना हुन्। निकाय वा घोषणा गर्नेले जारी, हस्ताक्षर र छाप नलगाएसम्म ती आधिकारिक हुँदैनन्।" } as L,
};
