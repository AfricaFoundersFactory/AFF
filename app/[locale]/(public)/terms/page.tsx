import { legalMetadata, legalRoute } from "@/components/site/LegalPage";
import { TERMS } from "@/lib/site/legal";

export const metadata = legalMetadata(TERMS);

export default legalRoute(TERMS);
