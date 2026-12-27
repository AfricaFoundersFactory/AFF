import { legalMetadata, legalRoute } from "@/components/site/LegalPage";
import { COOKIES } from "@/lib/site/legal";

export const metadata = legalMetadata(COOKIES);

export default legalRoute(COOKIES);
