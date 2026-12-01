// Route target for /new-zealand/*: picks a PageSpec by slug and renders it with the shared block system.
import ContentPage from "@/components/blocks/ContentPage";
import { NEWZEALAND_PAGES } from "@/data/pages/newzealand";
import type { PageSpec } from "@/components/blocks/spec";

const NewZealandPage = ({ page }: { page: keyof typeof NEWZEALAND_PAGES }) => <ContentPage spec={NEWZEALAND_PAGES[page] as PageSpec} />;
export default NewZealandPage;
