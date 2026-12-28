import type { Guide } from "../types";
import { dataRoom } from "./data-room-startup";
import { fixerPrix } from "./fixer-son-prix";
import { leverDesFonds } from "./lever-des-fonds";
import { pitchInvestisseur } from "./pitch-investisseur";
import { premiersClients } from "./trouver-ses-premiers-clients";
import { validerIdee } from "./valider-idee-startup";

/** One guide per week of the Sprint, in order. Few and complete on purpose: no page made for a keyword. */
export const SPRINT_GUIDES: Guide[] = [validerIdee, fixerPrix, premiersClients, pitchInvestisseur];

/** For startups that prepare a round. Linked from /fr/startups, not from the home page. */
export const STARTUP_GUIDES: Guide[] = [leverDesFonds, dataRoom];

export const GUIDES: Guide[] = [...SPRINT_GUIDES, ...STARTUP_GUIDES];

export const guidePath = (guide: Pick<Guide, "slug">) => `/fr/guides/${guide.slug}`;
