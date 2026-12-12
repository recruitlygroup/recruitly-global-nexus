// Real MEC admission history (MECEE-BL 2080, 2081, 2082 = BS) — replaces the old estimate model.
// Rank = overall CEE merit rank of the LAST candidate admitted. Compiled from MEC matching/admission lists as republished by
// entranceathletics.com (all three programmes, per quota and per college), cross-checked against smartacademyhq.com and
// entrancebooster.com (BSc Nursing: identical open/quota cut-offs and Maharajgunj paying cut-off 1380) and against the
// existing Recruitly MBBS benchmark sheet (ceeCutoffs.ts: all 14 MBBS quota ranks match). Re-verify against MEC PDFs each cycle.
// Years in tuples are ordered [2082, 2081, 2080]. `null` = college did not take part / no data.
//   HistCollege.y   = [firstRankAllotted, lowestRankAllotted] on the paying seats after all matching + re-matching rounds.
//   HistQuota.lowest= lowest rank admitted on that scholarship quota after all rounds.
//   OpenCollege     = BSc Nursing 2082 only: last open-merit scholarship rank allotted at that college (`last` = no open seat
//                     went there in later rounds, so this is the last round in which it did).
import type { ResultProgram } from "@/lib/ceeResults";

export type YearTriple<T> = readonly [T, T, T];
export interface HistCollege { id: string; seats: number; y: YearTriple<readonly [number, number] | null> }
export interface HistQuota { id: string; seats: number; lowest: YearTriple<number | null> }
export interface OpenCollege { id: string; rank: number; seats: number; last?: boolean }
export const HISTORY_YEARS = [2082, 2081, 2080] as const;

const MBBS_PAYING: HistCollege[] = [
  { id: "iom", seats: 100, y: [[460, 516], [380, 485], [304, 554]] },
  { id: "pahs", seats: 65, y: [[497, 536], [419, 624], [322, 567]] },
  { id: "naihs", seats: 130, y: [[558, 897], [556, 1465], [372, 905]] },
  { id: "bpkihs", seats: 130, y: [[581, 1217], [491, 1327], [376, 1222]] },
  { id: "kusms", seats: 130, y: [[737, 950], [691, 1552], [545, 934]] },
  { id: "kmc", seats: 130, y: [[1216, 2515], [1024, 2039], [968, 2161]] },
  { id: "poahs", seats: 50, y: [[1384, 3225], [1618, 3794], null] },
  { id: "manipal", seats: 120, y: [[1419, 3087], [1241, 2731], [1052, 2517]] },
  { id: "kahs", seats: 50, y: [[1560, 4971], [2225, 5286], [1170, 3860]] },
  { id: "rapti", seats: 50, y: [[1666, 4233], [2149, 4873], null] },
  { id: "kist", seats: 120, y: [[1801, 2976], [1292, 1924], [1216, 2294]] },
  { id: "mbahs", seats: 50, y: [[1870, 4679], null, null] },
  { id: "nmc", seats: 130, y: [[1894, 2757], [1392, 2161], [1302, 2203]] },
  { id: "cmc", seats: 130, y: [[2254, 3341], [1757, 3482], [1539, 2970]] },
  { id: "mihs", seats: 50, y: [[2322, 5194], [1664, 5108], null] },
  { id: "cms", seats: 130, y: [[2385, 3295], [1857, 3048], [1590, 2976]] },
  { id: "pusm", seats: 50, y: [[2953, 5004], null, null] },
  { id: "gandaki", seats: 120, y: [[3111, 3865], [2867, 3876], [2290, 3773]] },
  { id: "nobel", seats: 130, y: [[3189, 4420], [2853, 4097], [2484, 3372]] },
  { id: "ucms", seats: 120, y: [[3433, 4779], [2973, 4827], [2353, 3312]] },
  { id: "birat", seats: 130, y: [[3528, 4528], [3015, 4234], [2772, 3588]] },
  { id: "bc", seats: 60, y: [[3764, 5122], [3008, 4822], null] },
  { id: "nepalgunj_mc", seats: 130, y: [[4014, 4794], [3174, 4689], [2668, 3475]] },
  { id: "lumbini", seats: 120, y: [[4029, 4847], [3278, 4750], [2843, 3837]] },
  { id: "devdaha", seats: 90, y: [[4119, 5139], [3431, 5020], [2907, 3743]] },
  { id: "natmed", seats: 120, y: [[4180, 5206], [3467, 5326], [2860, 3812]] },
  { id: "janaki", seats: 60, y: [[4245, 5284], [3560, 5737], [2946, 3899]] },
];

const BDS_PAYING: HistCollege[] = [
  { id: "iom", seats: 25, y: [[271, 3727], [247, 928], [163, 2356]] },
  { id: "bpkihs", seats: 50, y: [[396, 2203], [282, 1785], [294, 1441]] },
  { id: "kusms", seats: 50, y: [[503, 3960], [505, 2751], [489, 2126]] },
  { id: "kmc", seats: 45, y: [[908, 3208], [912, 2999], [1031, 2423]] },
  { id: "kantipur_dental", seats: 60, y: [[1198, 3987], [967, 3194], [972, 2058]] },
  { id: "peoples_dental", seats: 60, y: [[1290, 4005], [894, 3095], [922, 2442]] },
  { id: "kist", seats: 40, y: [[1321, 3982], [1113, 3085], [1106, 2388]] },
  { id: "cmc", seats: 45, y: [[1438, 3981], [1101, 3291], [1149, 2682]] },
  { id: "nmc", seats: 45, y: [[1508, 3975], [1281, 3024], [1173, 2484]] },
  { id: "nepalgunj_mc", seats: 15, y: [[1563, 3918], [1516, 3406], null] },
  { id: "cms", seats: 50, y: [[1687, 3691], [1401, 3213], [1217, 2509]] },
  { id: "gandaki", seats: 30, y: [[1770, 3155], [1405, 2790], [1315, 2615]] },
  { id: "nobel", seats: 35, y: [[1799, 4020], [1435, 2690], [1299, 2383]] },
  { id: "ucms", seats: 50, y: [[1886, 4011], [1491, 3379], [1352, 2667]] },
  { id: "natmed", seats: 25, y: [[1898, 4026], [1485, 3416], [1356, 2634]] },
];

const NURSING_PAYING: HistCollege[] = [
  { id: "iom_nursing", seats: 60, y: [[306, 1380], [338, 2145], [201, 1394]] },
  { id: "naihs", seats: 50, y: [[400, 1424], [571, 2626], [387, 1369]] },
  { id: "bpkihs", seats: 60, y: [[578, 1900], [694, 2261], [583, 2608]] },
  { id: "pahs_nursing", seats: 60, y: [[712, 1514], [714, 3224], [538, 2816]] },
  { id: "nams", seats: 140, y: [[904, 2792], [775, 3358], [921, 3091]] },
  { id: "pokhara_nursing", seats: 40, y: [[1076, 1662], [661, 2829], [829, 1056]] },
  { id: "kusms", seats: 60, y: [[1094, 1908], [988, 3285], [675, 3217]] },
  { id: "poahs", seats: 40, y: [[1118, 1672], [838, 2523], [925, 1371]] },
  { id: "shas", seats: 30, y: [[1345, 1504], [1382, 3279], [1021, 3006]] },
  { id: "kmc", seats: 50, y: [[1402, 2707], [1473, 3286], [1085, 2901]] },
  { id: "mmih", seats: 50, y: [[1577, 2638], [1253, 3323], [1027, 3201]] },
  { id: "cmc", seats: 60, y: [[1685, 3967], [1457, 3436], [1107, 2886]] },
  { id: "biratnagar_nursing", seats: 50, y: [[1744, 2544], [1337, 3272], [1014, 2985]] },
  { id: "rapti", seats: 30, y: [[1803, 3884], [1636, 3441], [1703, 1703]] },
  { id: "nmc", seats: 50, y: [[1813, 2884], [1604, 3377], [1269, 2781]] },
  { id: "nams_academy", seats: 40, y: [[1912, 4479], [1358, 3450], [1150, 2973]] },
  { id: "mbahs", seats: 40, y: [[1948, 4482], [1367, 3544], [1226, 3017]] },
  { id: "manipal", seats: 60, y: [[2192, 4199], [1871, 3216], [1201, 3275]] },
  { id: "norvic", seats: 50, y: [[2243, 4021], [1851, 3456], [1790, 3020]] },
  { id: "ucms", seats: 50, y: [[2343, 4300], [1817, 3455], [1547, 2948]] },
  { id: "bb", seats: 40, y: [[2401, 3631], [1905, 3541], [1513, 3220]] },
  { id: "nepalgunj_nursing", seats: 40, y: [[2460, 4462], [1456, 3587], [1405, 3204]] },
  { id: "kmh_nursing", seats: 40, y: [[2499, 4304], [2061, 3501], [1536, 3165]] },
  { id: "om", seats: 40, y: [[2633, 4297], [2141, 3416], [1802, 3174]] },
  { id: "pusohs", seats: 40, y: [[2715, 4358], [1668, 3432], [1387, 3128]] },
  { id: "birgunj_nursing", seats: 50, y: [[2787, 4584], [2336, 3564], [1429, 3121]] },
  { id: "fwu", seats: 20, y: [[2801, 4572], [2700, 3783], null] },
  { id: "nobel", seats: 60, y: [[2934, 4289], [2439, 3462], [2129, 3156]] },
  { id: "charak", seats: 30, y: [[2956, 4331], [2478, 3570], [1862, 3283]] },
  { id: "kantipur_academy", seats: 40, y: [[2985, 4456], [2448, 3511], [1984, 3215]] },
  { id: "jf", seats: 40, y: [[3007, 4317], [2212, 3447], [1733, 2902]] },
  { id: "everest", seats: 40, y: [[3022, 4392], [2190, 3306], [2144, 2975]] },
  { id: "birat", seats: 60, y: [[3036, 4436], [2476, 3404], [2140, 2967]] },
  { id: "mihs", seats: 20, y: [[3065, 4323], [2295, 3664], [2321, 3236]] },
  { id: "narayani", seats: 40, y: [[3099, 4188], [2260, 3304], [1998, 3016]] },
  { id: "nobel_college", seats: 50, y: [[3108, 4491], [2435, 3474], [2133, 3181]] },
  { id: "asian", seats: 30, y: [[3214, 4296], [2408, 3294], [1889, 3094]] },
  { id: "bc", seats: 40, y: [[3253, 4568], null, null] },
  { id: "crimson", seats: 50, y: [[3282, 4549], [2742, 3345], [2431, 3175]] },
  { id: "hope", seats: 40, y: [[3358, 4391], [2625, 3489], [2229, 3125]] },
  { id: "kahs", seats: 20, y: [[3383, 4620], [2276, 3665], [1645, 3214]] },
  { id: "scheer", seats: 60, y: [[3487, 4224], [2758, 3366], [2173, 3110]] },
  { id: "lumbini", seats: 60, y: [[3531, 4527], [2754, 3644], [2302, 3279]] },
  { id: "yeti", seats: 40, y: [[3590, 4459], [2858, 3519], [2387, 3228]] },
  { id: "nagarik", seats: 40, y: [[3592, 4283], [2808, 3405], [2391, 3230]] },
  { id: "devdaha", seats: 50, y: [[3645, 4552], [2922, 3535], [2484, 3195]] },
  { id: "nepalgunj_mc", seats: 50, y: [[3686, 4473], [2963, 3567], [2206, 3099]] },
  { id: "chakrabarti", seats: 40, y: [[3693, 4510], [2891, 3546], [2376, 3153]] },
  { id: "shree", seats: 40, y: [[3715, 4070], [2968, 3580], null] },
  { id: "natmed", seats: 40, y: [[3782, 4616], [2420, 3599], [2179, 3259]] },
  { id: "suvekchya", seats: 40, y: [[3787, 4505], [3028, 3575], null] },
  { id: "hamro", seats: 40, y: [[3811, 4514], [3056, 3597], [2597, 3221]] },
  { id: "oasis", seats: 20, y: [[3897, 4401], null, null] },
  { id: "gandaki", seats: 50, y: [[3975, 4581], [2006, 3267], [1525, 2671]] },
  { id: "cms", seats: 60, y: [[4002, 4612], [1835, 3578], [1424, 3162]] },
  { id: "krishna", seats: 40, y: [[4031, 4674], [3138, 3720], [2652, 3331]] },
];

const BDS_QUOTAS: HistQuota[] = [
  { id: "open", seats: 65, lowest: [295, 252, 263] },
  { id: "madhesi", seats: 5, lowest: [353, 514, 280] },
  { id: "khas_arya", seats: 10, lowest: [844, 387, 520] },
  { id: "backward_area", seats: 2, lowest: [1472, 825, 505] },
  { id: "muslim", seats: 1, lowest: [485, 1022, 110] },
  { id: "disability", seats: 1, lowest: [2573, 919, 722] },
  { id: "female", seats: 15, lowest: [1291, 1207, 837] },
  { id: "martyr", seats: 1, lowest: [3650, 1867, 2418] },
  { id: "janajati", seats: 8, lowest: [2201, 1565, 1474] },
  { id: "tharu", seats: 2, lowest: [2993, 2149, 1610] },
  { id: "muslim_female", seats: 1, lowest: [1066, 1695, 1253] },
  { id: "madhesi_dalit", seats: 1, lowest: [2496, 2889, 1678] },
  { id: "dalit", seats: 5, lowest: [2901, 2920, 2656] },
  { id: "dalit_female", seats: 2, lowest: [2749, 2257, 1463] },
];

const NURSING_QUOTAS: HistQuota[] = [
  { id: "open", seats: 394, lowest: [927, 752, 681] },
  { id: "madhesi", seats: 30, lowest: [3165, 3340, 3010] },
  { id: "khas_arya", seats: 55, lowest: [2774, 2542, 2074] },
  { id: "backward_area", seats: 12, lowest: [2976, 2788, 2561] },
  { id: "muslim", seats: 5, lowest: [5760, 3354, 3452] },
  { id: "disability", seats: 6, lowest: [6258, 5209, 2962] },
  { id: "female", seats: 89, lowest: [2849, 2594, 2073] },
  { id: "martyr", seats: 5, lowest: [5703, 4839, 3197] },
  { id: "janajati", seats: 49, lowest: [2808, 2706, 2267] },
  { id: "tharu", seats: 15, lowest: [5311, 4278, 3927] },
  { id: "muslim_female", seats: 5, lowest: [5652, 4390, 3090] },
  { id: "madhesi_dalit", seats: 8, lowest: [5368, 5487, 2657] },
  { id: "dalit", seats: 30, lowest: [7398, 5410, 3567] },
  { id: "dalit_female", seats: 8, lowest: [7206, 5434, 3913] },
];

const NURSING_OPEN_BY_COLLEGE: OpenCollege[] = [
  { id: "iom_nursing", rank: 509, seats: 16 },
  { id: "kusms", rank: 520, seats: 2 },
  { id: "naihs", rank: 132, seats: 1, last: true },
  { id: "nams_academy", rank: 755, seats: 1, last: true },
  { id: "bc", rank: 847, seats: 1 },
  { id: "pahs_nursing", rank: 541, seats: 1 },
  { id: "bpkihs", rank: 793, seats: 7 },
  { id: "kmc", rank: 498, seats: 1 },
  { id: "cmc", rank: 184, seats: 3, last: true },
  { id: "nmc", rank: 369, seats: 3, last: true },
  { id: "mmih", rank: 346, seats: 1, last: true },
  { id: "nams", rank: 512, seats: 1 },
  { id: "manipal", rank: 604, seats: 1 },
  { id: "asian", rank: 795, seats: 1, last: true },
  { id: "cms", rank: 338, seats: 2, last: true },
  { id: "bb", rank: 729, seats: 1, last: true },
  { id: "kmh_nursing", rank: 659, seats: 2 },
  { id: "om", rank: 433, seats: 1, last: true },
  { id: "jf", rank: 460, seats: 1, last: true },
  { id: "ucms", rank: 339, seats: 1, last: true },
  { id: "norvic", rank: 376, seats: 2, last: true },
  { id: "gandaki", rank: 478, seats: 1, last: true },
  { id: "nobel_college", rank: 531, seats: 1, last: true },
  { id: "narayani", rank: 378, seats: 2, last: true },
  { id: "pokhara_nursing", rank: 556, seats: 1 },
  { id: "devdaha", rank: 828, seats: 1, last: true },
  { id: "kantipur_academy", rank: 675, seats: 1, last: true },
  { id: "natmed", rank: 925, seats: 1 },
  { id: "everest", rank: 413, seats: 1, last: true },
  { id: "nobel", rank: 646, seats: 1, last: true },
  { id: "shree", rank: 430, seats: 2, last: true },
  { id: "charak", rank: 440, seats: 2, last: true },
  { id: "yeti", rank: 448, seats: 1, last: true },
  { id: "poahs", rank: 663, seats: 2 },
  { id: "scheer", rank: 471, seats: 3, last: true },
  { id: "birat", rank: 821, seats: 1, last: true },
  { id: "janaki", rank: 481, seats: 1, last: true },
  { id: "lumbini", rank: 486, seats: 3, last: true },
  { id: "nepalgunj_mc", rank: 503, seats: 1, last: true },
  { id: "hope", rank: 529, seats: 1, last: true },
  { id: "suvekchya", rank: 848, seats: 1 },
  { id: "crimson", rank: 769, seats: 1, last: true },
  { id: "shas", rank: 676, seats: 2 },
  { id: "oasis", rank: 645, seats: 1, last: true },
  { id: "chakrabarti", rank: 845, seats: 1 },
  { id: "sanjeevani", rank: 764, seats: 1, last: true },
  { id: "biratnagar_nursing", rank: 927, seats: 3 },
  { id: "nagarik", rank: 718, seats: 1, last: true },
  { id: "hamro", rank: 886, seats: 1, last: true },
  { id: "mbahs", rank: 746, seats: 1 },
  { id: "pusohs", rank: 761, seats: 3, last: true },
  { id: "rapti", rank: 836, seats: 1, last: true },
  { id: "nepalgunj_nursing", rank: 862, seats: 1 },
  { id: "birgunj_nursing", rank: 889, seats: 2 },
  { id: "kahs", rank: 917, seats: 2 },
  { id: "mihs", rank: 784, seats: 3, last: true },
  { id: "krishna", rank: 744, seats: 0, last: true },
  { id: "fwu", rank: 849, seats: 1 },
];

export const PAYING_HISTORY: Record<ResultProgram, HistCollege[]> = { MBBS: MBBS_PAYING, BDS: BDS_PAYING, "BSc Nursing": NURSING_PAYING };
export const QUOTA_HISTORY: Partial<Record<ResultProgram, HistQuota[]>> = { BDS: BDS_QUOTAS, "BSc Nursing": NURSING_QUOTAS };
export { NURSING_OPEN_BY_COLLEGE };

/** Scholarship seats 2082 (open + quota) per programme, for display. */
export const SCHOLARSHIP_SEATS_2082: Record<ResultProgram, { open: number; quota: number }> = {
  MBBS: { open: 380, quota: 311 }, BDS: { open: 65, quota: 54 }, "BSc Nursing": { open: 394, quota: 317 },
};
/** Number of candidates who qualified each year, to show how fast the pool is growing. */
export const QUALIFIED_BY_YEAR: Record<ResultProgram, { y2083: number; y2082: number; y2081: number; y2080: number | null }> = {
  MBBS: { y2083: 10321, y2082: 8772, y2081: 7847, y2080: 6832 },
  BDS: { y2083: 6256, y2082: 4544, y2081: 3416, y2080: 2682 },
  "BSc Nursing": { y2083: 10805, y2082: 7529, y2081: 5533, y2080: 3955 },
};
