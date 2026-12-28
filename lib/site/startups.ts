import type { Question } from "./types";

/**
 * Startup page (/fr/startups): texts and prices. Kept out of the home page on
 * purpose (owner decision, 26 December 2026).
 *
 * Only promise what can be delivered today. The online startup space (tracked
 * links, voice practice, team accounts) joins this page once it is coded.
 */
export const STARTUPS = {
  slug: "startups",
  heading: "Un investisseur va te questionner. Arrive avec les réponses.",
  seoTitle: "Programme startup : préparer ta levée de fonds",
  description:
    "Huit semaines de coaching individuel pour préparer ta startup à une levée de fonds : diagnostic, chiffres, data room, pitch. En ligne, depuis Abidjan.",
  lead: "En huit semaines sur Google Meet, on met en ordre tes chiffres, tes contrats et ton histoire. Tu ouvres ton dossier quand il est prêt, pas quand on te presse.",
  updated: "2026-12-28",
} as const;

export const STARTUPS_PATH = `/fr/${STARTUPS.slug}`;

export type OfferKey = "diagnostic" | "programme";

export const STARTUP_OFFERS: Record<OfferKey, { name: string; priceXof: number; pitch: string; items: string[]; action: string }> = {
  diagnostic: {
    name: "Diagnostic investisseur",
    priceXof: 75_000,
    pitch: "Pour savoir où tu en es, avant de contacter qui que ce soit.",
    items: [
      "Un rapport sur dix thèmes, avec une note et une raison pour chacun",
      "Ton deck relu slide par slide",
      "Les questions qu'on va te poser, classées par difficulté",
      "Une heure avec Marouane sur Google Meet pour tout passer en revue",
    ],
    action: "Demander mon diagnostic",
  },
  programme: {
    name: "Programme Startup",
    priceXof: 600_000,
    pitch: "Pour arriver devant un investisseur avec un dossier qui tient.",
    items: [
      "Tout le diagnostic, refait à la fin pour mesurer le chemin",
      "Huit séances individuelles, une par semaine, avec Marouane et d'autres coachs",
      "Des coachs en finance internationale, en stratégie et en gestion des risques",
      "Une séance en plus avec un expert juridique",
      "Ta data room rangée et relue, document par document",
      "Un entraînement aux questions difficiles, jusqu'à ce que tu tiennes",
      "Ton plan des 90 jours, avec la liste des personnes à contacter",
    ],
    action: "Demander une place",
  },
};

/** The game at the top of the page: a question, and what to prepare when the answer is no. */
export const INVESTOR_QUESTIONS: { q: string; prepare: string }[] = [
  { q: "Combien de mois te reste-t-il en caisse ?", prepare: "ta trésorerie" },
  { q: "Un nouveau client te coûte combien ?", prepare: "ce que coûte un client" },
  { q: "Et si ton associé part demain ?", prepare: "le départ d'un associé" },
  { q: "À qui appartient ta marque ?", prepare: "la propriété de ta marque" },
  { q: "Mon argent servira à quoi, exactement ?", prepare: "l'usage de l'argent" },
  { q: "Je peux appeler trois de tes clients ?", prepare: "des clients à appeler" },
];

export const FOR_YOU = [
  "Des clients paient déjà, même peu nombreux",
  "Tu cherches de l'argent dans les douze prochains mois",
  "Tu veux entendre ce qui ne va pas avant tout le monde",
];

export const SPRINT_FIRST = [
  "Tu as une idée, mais pas encore de client",
  "Tu n'as jamais annoncé ton prix à voix haute",
  "Tu veux avancer en groupe, en quatre semaines",
];

export const STEPS: { when: string; name: string; text: string; result: string }[] = [
  {
    when: "Semaines 1 et 2",
    name: "Le diagnostic",
    text: "On lit ton dossier avec les yeux d'un investisseur. Dix thèmes, dix notes, et les trois points à régler d'abord.",
    result: "Ton rapport, écrit et signé par Marouane",
  },
  {
    when: "Semaines 3 et 4",
    name: "Les chiffres",
    text: "Ce que rapporte un client, tes mois de trésorerie, ton besoin. Le coach en finance internationale cherche les trous avant les autres.",
    result: "Des prévisions sur trois ans que tu sais défendre",
  },
  {
    when: "Semaines 5 et 6",
    name: "La data room",
    text: "Statuts, pacte, contrats, comptes. Chaque document manquant se voit, et trouve sa place.",
    result: "Un dossier rangé, prêt à être ouvert",
  },
  {
    when: "Semaines 7 et 8",
    name: "Les rendez-vous",
    text: "Ton deck passe au crible, slide par slide. Tu t'entraînes à voix haute, puis tu choisis à qui tu ouvres ton dossier.",
    result: "Ta liste de contacts et ton plan des 90 jours",
  },
];

/** Sample report shown on the page: always labelled as an example. */
export const SAMPLE_REPORT = {
  score: 65,
  start: 42,
  themes: [
    { name: "Traction", score: 66 },
    { name: "Produit", score: 74 },
    { name: "Finances", score: 48 },
    { name: "Juridique", score: 35 },
  ],
};

/** Coaches first, then the specialists called in when a subject needs them. Same order as EXPERT_DRAWINGS. */
export const EXPERTS = [
  { name: "Finance internationale", what: "Prévisions, valorisation, investisseurs à l'étranger", tint: "#BDE9CE" },
  { name: "Stratégie", what: "Choix du marché, partenaires, ordre des priorités", tint: "#F2B7C8" },
  { name: "Gestion des risques", what: "Ce qui peut casser, et ton plan si ça casse", tint: "#FBC95B" },
  { name: "Juridique", what: "Statuts, pacte entre associés, contrats", tint: "#7FC99E" },
  { name: "Cybersécurité", what: "Accès, sauvegardes, données des clients", tint: "#BDE9CE" },
  { name: "ISO et qualité", what: "Certifications demandées par les grands comptes", tint: "#F2B7C8" },
];

export const REFUSALS = [
  { title: "Te promettre une levée", text: "Personne ne peut le garantir. On te promet un dossier que tu sais défendre." },
  { title: "Prendre une part de ta société", text: "Tu paies un prix, et ton capital reste à toi." },
  { title: "Toucher une commission", text: "AFF ne gagne rien sur l'argent que tu lèves." },
  { title: "Montrer ton dossier", text: "Rien ne sort sans ton accord écrit." },
];

export const STARTUP_QUESTIONS: Question[] = [
  {
    q: "Vous me trouvez des investisseurs ?",
    a: "Non. On te prépare, et tu choisis à qui tu parles. AFF ne fait ni courtage, ni mise en relation payante.",
  },
  {
    q: "Mon idée n'a pas encore de client. Je peux venir ?",
    a: "Commence par le [Sprint AFF](/fr). En quatre semaines, tu cherches tes premiers clients. Ce programme prend la suite.",
  },
  {
    q: "Qui verra mon dossier ?",
    a: "Marouane, et les coachs et experts que tu acceptes. Chacun signe un engagement de confidentialité.",
  },
  {
    q: "Il faut être une startup technologique ?",
    a: "Non. Une marque, une usine, un jeu, un service : ce qui compte, ce sont des clients qui paient et l'envie de grandir vite.",
  },
  {
    q: "Et si je ne lève pas ?",
    a: "Tu repars avec des chiffres clairs, des contrats en ordre et une entreprise plus facile à diriger. Une banque ou un partenaire posera les mêmes questions.",
  },
  {
    q: "Comment je paie ?",
    a: "En une fois, avant de commencer, par Wave, Orange Money ou Moov Money. Tu envoies d'abord ta demande. Marouane la lit, puis tu reçois un devis si le programme te convient.",
  },
];

export const DISCLAIMER =
  "AFF prépare les fondateurs. Ce n'est ni un conseil en investissement, ni un intermédiaire financier, et ce programme ne remplace pas un avocat ou un expert-comptable.";
