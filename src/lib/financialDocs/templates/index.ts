// Template registry. Each template is a JSON file with bilingual body text; the country JSON lists which ones it uses.
import relationship from "./relationship.json";
import incomeSource from "./income-source.json";
import sponsorDeclaration from "./sponsor-declaration.json";
import freeDisposal from "./free-disposal.json";
import type { WardTemplate } from "../pdf/types";

export const TEMPLATES: Record<string, WardTemplate> = {
  relationship, "income-source": incomeSource, "sponsor-declaration": sponsorDeclaration, "free-disposal": freeDisposal,
} as unknown as Record<string, WardTemplate>;
export const TEMPLATE_IDS = Object.keys(TEMPLATES);
