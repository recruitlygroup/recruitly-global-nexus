// Generic content page. All copy lives in src/data/pages/*.ts as PageSpec objects and is rendered by <ContentPage/>.
import ContentPage from "@/components/blocks/ContentPage";
import { SEEKER_PAGES } from "@/data/pages/seekers";
import { EMPLOYER_PAGES } from "@/data/pages/employers";
import { COMPANY_PAGES } from "@/data/pages/company";
import { LEARN_PAGES } from "@/data/pages/learn";
import { INTERN_NEPAL_PAGES } from "@/data/pages/internNepal";
import { MBBS_AUSTRALIA_PAGES } from "@/data/pages/mbbsAustralia";
import { MEET_CANDIDATES_PAGES } from "@/data/pages/meetCandidates";
import { REQUIRED_DOCUMENTS_PAGES } from "@/data/pages/requiredDocuments";
import { APPLICATION_SUPPORT_PAGES } from "@/data/pages/applicationSupport";
import { COUNTRY_HIRING_PAGES } from "@/data/pages/countryHiring";
import { SLOVENIA_EMPLOYER_KIT_PAGES } from "@/data/pages/sloveniaEmployerKit";
import { NZ_BEAUTY_PAGES } from "@/data/pages/nzBeauty";
import { UAE_BEAUTY_PAGES } from "@/data/pages/uaeBeauty";
import NotFound from "./NotFound";

const PAGES = { ...SEEKER_PAGES, ...EMPLOYER_PAGES, ...COMPANY_PAGES, ...LEARN_PAGES, ...INTERN_NEPAL_PAGES, ...MBBS_AUSTRALIA_PAGES, ...MEET_CANDIDATES_PAGES, ...REQUIRED_DOCUMENTS_PAGES, ...APPLICATION_SUPPORT_PAGES, ...COUNTRY_HIRING_PAGES, ...SLOVENIA_EMPLOYER_KIT_PAGES, ...NZ_BEAUTY_PAGES, ...UAE_BEAUTY_PAGES };

const InfoPage = ({ slug }: { slug: string }) => {
  const spec = PAGES[slug];
  return spec ? <ContentPage spec={spec} /> : <NotFound />;
};
export default InfoPage;
