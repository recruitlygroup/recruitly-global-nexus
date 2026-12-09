import type { CountryIntel } from "./types";
import { GEORGIA_INTEL } from "./georgia";
import { SLOVAKIA_INTEL } from "./slovakia";
import { AUSTRIA_INTEL } from "./austria";
import { LITHUANIA_INTEL } from "./lithuania";
import { SLOVENIA_INTEL } from "./slovenia";
import { INDIA_INTEL } from "./india";

/** Countries with verified deadline and university pages. Add the new file here and to INTEL_COUNTRIES in src/config/nav.ts. */
export const COUNTRY_INTEL: Record<string, CountryIntel> = { georgia: GEORGIA_INTEL, slovakia: SLOVAKIA_INTEL, austria: AUSTRIA_INTEL, lithuania: LITHUANIA_INTEL, slovenia: SLOVENIA_INTEL, india: INDIA_INTEL };
