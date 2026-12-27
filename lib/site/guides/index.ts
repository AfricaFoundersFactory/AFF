import type { Guide } from "../types";
import { fixerPrix } from "./fixer-son-prix";
import { pitchInvestisseur } from "./pitch-investisseur";
import { premiersClients } from "./trouver-ses-premiers-clients";
import { validerIdee } from "./valider-idee-startup";

/** One guide per week of the Sprint, in order. Few and complete on purpose: no page made for a keyword. */
export const GUIDES: Guide[] = [validerIdee, fixerPrix, premiersClients, pitchInvestisseur];

export const guidePath = (guide: Pick<Guide, "slug">) => `/fr/guides/${guide.slug}`;
