import type { PublicOfferCode } from "@/lib/mentor/catalog";

export type PublicResourceCategoryKey =
  | "market_validation"
  | "business_model"
  | "pitch"
  | "finance"
  | "strategy"
  | "funding"
  | "ai";

export type PublicResourceAccess = "free" | "preview";

export type LocalizedText = {
  fr: string;
  en: string;
};

export type PublicEditorialResource = {
  id: string;
  category: PublicResourceCategoryKey;
  access: PublicResourceAccess;
  readingMinutes: number;
  formatLabel: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  /** Concise, actionable takeaways for free guides, or scope preview bullets for premium methods. */
  keyPoints: {
    fr: string[];
    en: string[];
  };
  /** Practical self-check or preview note shown when expanded. */
  practicalNote: LocalizedText;
  relatedOfferCode: Extract<
    PublicOfferCode,
    "AFF_DIAGNOSTIC" | "BUSINESS_MODEL_SPRINT" | "AFF_EXPERT_PACK"
  >;
};

export const PUBLIC_RESOURCE_CATEGORIES: ReadonlyArray<{
  key: PublicResourceCategoryKey;
  label: LocalizedText;
}> = [
  {
    key: "market_validation",
    label: { fr: "Validation de marché", en: "Market Validation" },
  },
  {
    key: "business_model",
    label: { fr: "Business model", en: "Business Model" },
  },
  {
    key: "pitch",
    label: { fr: "Pitch", en: "Pitch" },
  },
  {
    key: "finance",
    label: { fr: "Finances", en: "Finance" },
  },
  {
    key: "strategy",
    label: { fr: "Stratégie", en: "Strategy" },
  },
  {
    key: "funding",
    label: { fr: "Financement", en: "Funding" },
  },
  {
    key: "ai",
    label: { fr: "Intelligence artificielle", en: "Artificial Intelligence" },
  },
] as const;

export const FEATURED_EBOOK = {
  title: {
    fr: "Bâtir une Startup Tech en Afrique",
    en: "Building a Tech Startup in Africa",
  },
  author: "Marouane Jebbar",
  authorRole: {
    fr: "Fondateur de Côte d'Ivoire Drone & Lead Mentor Africa Founders Factory",
    en: "Founder of Côte d'Ivoire Drone & Lead Mentor at Africa Founders Factory",
  },
  subtitle: {
    fr: "Repères concrets pour valider un besoin réel, structurer un modèle économique viable et exécuter avec discipline sur les marchés africains.",
    en: "Practical guidance to validate real market needs, structure a viable business model and execute with discipline across African markets.",
  },
  chapters: {
    fr: [
      "Chapitre 1 : Partir d'un problème vérifié sur le terrain plutôt que d'une intuition technologique",
      "Chapitre 2 : Construire une proposition de valeur et un prix adaptés au pouvoir d'achat et aux cycles locaux",
      "Chapitre 3 : Concevoir un produit sobre, fiable et soutenable techniquement",
      "Chapitre 4 : Piloter la trésorerie, les marges unitaires et les premiers revenus",
      "Chapitre 5 : Structurer les partenariats B2B, institutionnels et la conformité",
      "Chapitre 6 : Choisir le bon levier de financement (revenus clients, subventions, dette ou capital)",
    ],
    en: [
      "Chapter 1: Starting from field-verified customer pain rather than a technology hunch",
      "Chapter 2: Designing a value proposition and pricing suited to local purchasing power and sales cycles",
      "Chapter 3: Shipping a lean, reliable and technically sustainable product",
      "Chapter 4: Managing cash flow, unit margins and early commercial revenue",
      "Chapter 5: Structuring B2B, institutional partnerships and legal readiness",
      "Chapter 6: Selecting the right funding path (customer revenue, grants, debt or equity)",
    ],
  },
  previewNotice: {
    fr: "Les fiches en accès libre ci-dessous introduisent les principes fondamentaux. Les grilles complètes d'exercices et l'accompagnement appliqué sont réservés à l'ouvrage complet et aux séances AFF Mentor.",
    en: "The free guides below introduce the foundational principles. Full applied worksheets and personalized execution reviews remain exclusive to the complete book and AFF Mentor sessions.",
  },
} as const;

export function getEbookPurchaseUrl(): string | null {
  const url = process.env.AFF_EBOOK_PURCHASE_URL?.trim();
  if (!url) return null;
  if (!url.startsWith("https://")) return null;
  return url;
}

export const PUBLIC_EDITORIAL_RESOURCES: readonly PublicEditorialResource[] = [
  {
    id: "market-validation-5-questions",
    category: "market_validation",
    access: "free",
    readingMinutes: 4,
    formatLabel: { fr: "Fiche pratique", en: "Practical Brief" },
    title: {
      fr: "Cinq vérifications terrain avant de développer votre produit",
      en: "Five field checks before building your product",
    },
    summary: {
      fr: "Comment distinguer un compliment poli d'un véritable besoin économique lors de vos premiers entretiens clients.",
      en: "How to separate polite encouragement from a genuine economic need during your first customer interviews.",
    },
    keyPoints: {
      fr: [
        "Interrogez le comportement passé du client : comment contourne-t-il le problème aujourd'hui et combien cela lui coûte-t-il en temps ou en argent ?",
        "Identifiez le déclencheur d'achat : à quel moment précis le problème devient-il urgent au point de payer ?",
        "Mesurez la fréquence réelle du besoin sur 30 jours plutôt que sur une déclaration générale.",
        "Testez une contrepartie concrète dès la phase exploratoire : précommande, lettre d'intention cadrée ou pilote payant.",
      ],
      en: [
        "Ask about past behavior: how does the customer work around the problem today, and what does it cost in time or money?",
        "Identify the buying trigger: when does the issue become urgent enough to justify paying?",
        "Measure actual frequency over 30 days instead of relying on broad opinions.",
        "Test a tangible commitment early: pre-order, scoped letter of intent or paid pilot.",
      ],
    },
    practicalNote: {
      fr: "Exercice d'auto-contrôle : listez vos 10 derniers échanges clients et comptez uniquement ceux où votre interlocuteur a décrit une dépense ou une perte chiffrable actuelle.",
      en: "Self-check: list your last 10 customer conversations and count only those where the prospect described a current, quantifiable expense or loss.",
    },
    relatedOfferCode: "AFF_DIAGNOSTIC",
  },
  {
    id: "business-model-unit-economics",
    category: "business_model",
    access: "free",
    readingMinutes: 5,
    formatLabel: { fr: "Repère méthodologique", en: "Method Guide" },
    title: {
      fr: "Poser ses premières hypothèses de prix et de marge unitaire",
      en: "Setting initial pricing and unit margin hypotheses",
    },
    summary: {
      fr: "Les quatre variables minimales pour vérifier qu'une offre peut générer une marge positive avant de chercher à passer à l'échelle.",
      en: "The four core variables needed to verify whether an offer can generate positive unit margin before scaling.",
    },
    keyPoints: {
      fr: [
        "Définissez l'unité de facturation la plus lisible pour le client (abonnement mensuel, commission sur transaction, forfait par opération).",
        "Intégrez tous les coûts directs de délivrance : frais de paiement Mobile Money, logistique, support humain et infrastructure.",
        "Estimez le délai réel d'encaissement, particulièrement critique en vente B2B.",
        "Vérifiez combien de clients actifs sont nécessaires pour couvrir vos charges fixes mensuelles incompressibles.",
      ],
      en: [
        "Choose the billing unit clearest to your buyer (monthly subscription, transaction fee, per-operation package).",
        "Include all direct delivery costs: Mobile Money collection fees, logistics, human operations and infrastructure.",
        "Account for real cash collection delays, especially in B2B sales cycles.",
        "Calculate how many active customers are required to cover core monthly fixed costs.",
      ],
    },
    practicalNote: {
      fr: "Si votre marge directe par commande est négative ou incertaine, la priorité n'est pas le volume marketing mais l'ajustement du prix ou du coût de service.",
      en: "If direct margin per transaction is negative or unclear, priority goes to fixing pricing or delivery cost before spending on acquisition.",
    },
    relatedOfferCode: "BUSINESS_MODEL_SPRINT",
  },
  {
    id: "pitch-clarity-structure",
    category: "pitch",
    access: "free",
    readingMinutes: 4,
    formatLabel: { fr: "Guide court", en: "Short Guide" },
    title: {
      fr: "Structurer une présentation claire en sept séquences",
      en: "Structuring a clear seven-part startup presentation",
    },
    summary: {
      fr: "Une trame sobre pour présenter votre projet à un partenaire, un jury ou un investisseur en moins de cinq minutes.",
      en: "A concise narrative structure to present your venture to a partner, jury or investor in under five minutes.",
    },
    keyPoints: {
      fr: [
        "1. Le constat factuel : quel problème précis observez-vous et sur quelle cible ?",
        "2. La solution en une phrase : ce que fait concrètement votre produit ou service.",
        "3. La preuve terrain : premiers revenus, pilotes signés, usage récurrent ou enseignements vérifiés.",
        "4. Le modèle économique : comment vous facturez et avec quelle marge visée.",
        "5. Le marché adressable réaliste : votre premier segment géographique et sectoriel accessible.",
        "6. L'équipe : pourquoi votre parcours vous donne un avantage d'exécution sur ce sujet.",
        "7. L'objectif précis de l'échange : partenariat commercial, pilote, subvention ou financement chiffré.",
      ],
      en: [
        "1. Factual observation: what specific problem do you see and for which customer?",
        "2. One-sentence solution: what your product or service concretely delivers.",
        "3. Field evidence: early revenue, signed pilots, repeat usage or verified findings.",
        "4. Business model: how you charge and your target margin structure.",
        "5. Realistic addressable market: your immediate geographic and sector wedge.",
        "6. Team: why your background creates an execution advantage here.",
        "7. Clear ask: commercial pilot, partnership, grant or quantified funding need.",
      ],
    },
    practicalNote: {
      fr: "Adaptez toujours la dernière séquence à votre interlocuteur : un client B2B attend un pilote maîtrisé, tandis qu'un investisseur évalue la trajectoire et l'usage des fonds.",
      en: "Always tailor the closing sequence to your audience: a B2B buyer looks for a low-risk pilot, whereas an investor evaluates trajectory and capital allocation.",
    },
    relatedOfferCode: "AFF_EXPERT_PACK",
  },
  {
    id: "finance-cash-runway-basics",
    category: "finance",
    access: "free",
    readingMinutes: 4,
    formatLabel: { fr: "Fiche pratique", en: "Practical Brief" },
    title: {
      fr: "Suivre sa trésorerie et son horizon de visibilité sans outil complexe",
      en: "Tracking cash and runway without complex tooling",
    },
    summary: {
      fr: "Les trois indicateurs hebdomadaires indispensables pour éviter les ruptures de trésorerie en phase d'amorçage.",
      en: "The three weekly metrics every early-stage founder needs to prevent unexpected cash shortfalls.",
    },
    keyPoints: {
      fr: [
        "Trésorerie disponible réelle : solde bancaire et comptes marchands effectivement mobilisables à date.",
        "Consommation nette mensuelle (burn net) : sorties réelles moins encaissements clients effectivement reçus (hors factures en attente).",
        "Horizon de visibilité (runway) : nombre de mois couverts au rythme actuel sans nouvel apport externe.",
        "Seuil d'alerte : engagez toute démarche commerciale ou financière au moins 6 mois avant la fin de votre visibilité.",
      ],
      en: [
        "Available cash on hand: actual bank and merchant balances usable today.",
        "Monthly net burn: real cash outflows minus collected customer cash (excluding unpaid invoices).",
        "Runway: months of operation covered at current burn with zero new external capital.",
        "Action threshold: trigger commercial adjustments or financing plans at least 6 months ahead of cash depletion.",
      ],
    },
    practicalNote: {
      fr: "Ne confondez jamais chiffre d'affaires facturé et trésorerie encaissée : seule la trésorerie paye les équipes et les fournisseurs.",
      en: "Never confuse invoiced revenue with collected cash: only collected cash pays salaries and suppliers.",
    },
    relatedOfferCode: "AFF_DIAGNOSTIC",
  },
  {
    id: "strategy-30-day-focus",
    category: "strategy",
    access: "free",
    readingMinutes: 3,
    formatLabel: { fr: "Cadre d'exécution", en: "Execution Frame" },
    title: {
      fr: "Arbitrer ses priorités sur 30 jours quand tout semble urgent",
      en: "Choosing 30-day priorities when everything feels urgent",
    },
    summary: {
      fr: "Une règle simple pour limiter la dispersion du fondateur et concentrer l'équipe sur le goulot d'étranglement principal.",
      en: "A disciplined rule to curb founder dispersion and align execution around the single primary bottleneck.",
    },
    keyPoints: {
      fr: [
        "Identifiez l'unique contrainte qui bloque l'étape suivante : preuve du besoin, stabilité produit, conversion commerciale ou trésorerie.",
        "Limitez votre feuille de route à trois objectifs mesurables sur 30 jours.",
        "Reportez explicitement les chantiers secondaires (refonte graphique, fonctionnalités annexes, communication prématurée).",
        "Tenez une revue hebdomadaire de 30 minutes centrée sur les preuves obtenues et les blocages rencontrés.",
      ],
      en: [
        "Name the single constraint blocking your next milestone: demand proof, product stability, sales conversion or cash.",
        "Cap your 30-day plan at three measurable objectives.",
        "Explicitly defer secondary tasks (cosmetic redesigns, side features, premature PR).",
        "Run a 30-minute weekly check-in focused strictly on evidence gathered and active blockers.",
      ],
    },
    practicalNote: {
      fr: "Vous pouvez utiliser gratuitement l'outil AFF Score pour mettre en évidence vos trois priorités actuelles.",
      en: "You can run the free AFF Score diagnostic to surface your top three current priorities.",
    },
    relatedOfferCode: "AFF_DIAGNOSTIC",
  },
  {
    id: "funding-choose-right-instrument",
    category: "funding",
    access: "free",
    readingMinutes: 5,
    formatLabel: { fr: "Note d'orientation", en: "Orientation Note" },
    title: {
      fr: "Revenus clients, subventions ou levée de fonds : quel levier à quel stade ?",
      en: "Customer revenue, grants or equity: matching capital to your stage",
    },
    summary: {
      fr: "Comprendre les exigences réelles de chaque source de financement afin d'éviter des démarches prématurées.",
      en: "Understanding what each capital source expects so you avoid premature or misaligned fundraising efforts.",
    },
    keyPoints: {
      fr: [
        "Les revenus clients restent le premier financement non dilutif et la meilleure preuve de traction.",
        "Les subventions (grants) et concours conviennent aux projets à fort impact mesurable ou R&D, mais imposent des délais longs et un reporting rigoureux.",
        "Le capital-risque (equity) exige un potentiel de croissance rapide, une équipe complémentaire et une documentation structurée (Data Room).",
        "Préparer un dossier solide suppose d'aligner le montant recherché sur des jalons opérationnels précis à 12 ou 18 mois.",
      ],
      en: [
        "Customer revenue remains the strongest non-dilutive capital and the clearest proof of demand.",
        "Grants fit ventures with measurable impact or technical R&D, but involve long timelines and strict reporting.",
        "Equity capital requires scalable economics, a complementary team and clean documentation (Data Room).",
        "Credible preparation ties the amount requested to specific 12- to 18-month operational milestones.",
      ],
    },
    practicalNote: {
      fr: "Aucun accompagnement sérieux ne peut garantir l'obtention d'un financement : la préparation vise à fiabiliser vos fondamentaux et vos dossiers.",
      en: "No credible advisor can guarantee funding: preparation focuses on strengthening your fundamentals and documentation.",
    },
    relatedOfferCode: "AFF_EXPERT_PACK",
  },
  {
    id: "ai-pragmatic-startup-adoption",
    category: "ai",
    access: "free",
    readingMinutes: 4,
    formatLabel: { fr: "Fiche pratique", en: "Practical Brief" },
    title: {
      fr: "Intégrer l'intelligence artificielle de façon utile et maîtrisée",
      en: "Adopting artificial intelligence pragmatically in your startup",
    },
    summary: {
      fr: "Comment utiliser l'IA pour améliorer vos opérations ou votre produit sans fragiliser vos coûts, vos données ou la confiance client.",
      en: "How to apply AI to operations or product workflows without compromising unit costs, data privacy or customer trust.",
    },
    keyPoints: {
      fr: [
        "Partez d'un gain mesurable pour l'utilisateur (temps économisé, réduction d'erreurs, traitement documentaire) et non d'un effet d'annonce.",
        "Évaluez le coût d'inférence par utilisateur actif afin de préserver votre marge unitaire.",
        "Conservez une validation humaine sur les décisions sensibles (finance, juridique, santé, éligibilité).",
        "Encadrez strictement les données personnelles envoyées à des fournisseurs tiers conformément aux exigences légales.",
      ],
      en: [
        "Start from a measurable user gain (time saved, fewer errors, faster document handling) rather than buzzwords.",
        "Model inference cost per active user early so unit margins stay healthy.",
        "Keep human review on high-stakes outputs (finance, legal, health, eligibility decisions).",
        "Control personal data sent to external model providers in line with applicable privacy laws.",
      ],
    },
    practicalNote: {
      fr: "Un processus simple assisté par IA et vérifié sur 20 clients vaut mieux qu'une architecture complexe sans usage récurrent.",
      en: "A simple AI-assisted workflow validated with 20 customers beats a complex architecture with no repeat usage.",
    },
    relatedOfferCode: "AFF_EXPERT_PACK",
  },
  {
    id: "preview-business-model-sprint-canvas",
    category: "business_model",
    access: "preview",
    readingMinutes: 3,
    formatLabel: { fr: "Aperçu méthode AFF", en: "AFF Method Preview" },
    title: {
      fr: "Architecture d'un sprint de structuration du modèle économique",
      en: "Inside an AFF Business Model Sprint",
    },
    summary: {
      fr: "Aperçu du cadre de travail utilisé lors de l'atelier AFF Business Model Sprint pour aligner segment cible, tarification et plan de validation commerciale.",
      en: "Preview of the working framework used in the AFF Business Model Sprint to align target segment, pricing structure and commercial validation.",
    },
    keyPoints: {
      fr: [
        "Diagnostic croisé entre le segment client prioritaire, la fréquence d'achat et la capacité réelle de paiement.",
        "Stress-test de la grille tarifaire et des coûts directs d'acquisition et d'exploitation.",
        "Identification des trois hypothèses commerciales les plus risquées à vérifier sous 30 jours.",
        "Livrable réservé aux participants : fiche de synthèse du modèle économique et protocole d'expérimentation terrain personnalisé.",
      ],
      en: [
        "Cross-check between primary customer segment, purchase frequency and actual willingness to pay.",
        "Stress-test of pricing tiers alongside direct acquisition and delivery costs.",
        "Isolation of the three riskiest commercial assumptions to validate within 30 days.",
        "Participant deliverable: tailored business model brief and 30-day field validation protocol.",
      ],
    },
    practicalNote: {
      fr: "Aperçu éditorial : les matrices complètes et le travail appliqué sur vos chiffres sont réalisés en séance individuelle dans le cadre de l'offre AFF Business Model Sprint (59 000 FCFA).",
      en: "Editorial preview: full worksheets and hands-on modeling on your numbers take place during the 1:1 AFF Business Model Sprint (59,000 FCFA).",
    },
    relatedOfferCode: "BUSINESS_MODEL_SPRINT",
  },
  {
    id: "preview-b2b-deal-and-grants",
    category: "strategy",
    access: "preview",
    readingMinutes: 3,
    formatLabel: { fr: "Aperçu méthode AFF", en: "AFF Method Preview" },
    title: {
      fr: "Préparer un partenariat B2B ou un dossier de subvention exigeant",
      en: "Preparing enterprise B2B pilots and competitive grant files",
    },
    summary: {
      fr: "Aperçu des critères examinés par les grands comptes et les bailleurs institutionnels avant d'engager un pilote ou un financement.",
      en: "Preview of the evaluation criteria corporate buyers and institutional grantmakers scrutinize before approving a pilot or award.",
    },
    keyPoints: {
      fr: [
        "Cartographie des décideurs : sponsor métier, direction technique, achats et conformité.",
        "Cadrage d'un pilote (POC) limité dans le temps avec indicateurs de succès chiffrés dès le départ.",
        "Pour les grants : cohérence entre objectifs du programme, indicateurs d'impact vérifiables et budget réaliste.",
        "Accompagnement complet disponible sur mesure au sein de l'offre AFF Expert Pack.",
      ],
      en: [
        "Stakeholder mapping across business sponsor, technical lead, procurement and compliance.",
        "Time-boxed pilot (POC) design with success metrics agreed upfront.",
        "For grants: alignment between program mandate, verifiable impact indicators and realistic budgeting.",
        "Full hands-on preparation available as a tailored engagement inside the AFF Expert Pack.",
      ],
    },
    practicalNote: {
      fr: "Aperçu éditorial : la revue approfondie de vos propositions commerciales B2B ou dossiers de subvention relève du programme sur mesure AFF Expert Pack.",
      en: "Editorial preview: in-depth review of B2B proposals or grant applications is delivered through the tailored AFF Expert Pack.",
    },
    relatedOfferCode: "AFF_EXPERT_PACK",
  },
  {
    id: "preview-investor-data-room-readiness",
    category: "funding",
    access: "preview",
    readingMinutes: 3,
    formatLabel: { fr: "Aperçu méthode AFF", en: "AFF Method Preview" },
    title: {
      fr: "Audit de préparation investisseur et cohérence de la Data Room",
      en: "Investor readiness audit and Data Room consistency",
    },
    summary: {
      fr: "Aperçu des points de cohérence vérifiés entre votre pitch deck, vos données financières et vos pièces juridiques avant une levée.",
      en: "Preview of the consistency checks run across your pitch deck, financial model and corporate documents ahead of fundraising.",
    },
    keyPoints: {
      fr: [
        "Alignement strict des chiffres clés (revenus, croissance, rétention, trésorerie) entre le deck et les tableaux financiers.",
        "Organisation claire de l'index documentaire : statuts, table de capitalisation, contrats clés et propriété intellectuelle.",
        "Identification préventive des zones de fragilité (red flags) avant les premiers entretiens.",
        "Revue spécialisée intégrée à la demande dans l'offre AFF Expert Pack.",
      ],
      en: [
        "Strict alignment of core metrics (revenue, growth, retention, cash) across pitch deck and financial sheets.",
        "Clean Data Room structure: corporate filings, cap table, key contracts and IP ownership.",
        "Early detection of diligence red flags prior to investor meetings.",
        "Specialized review available on request within the AFF Expert Pack.",
      ],
    },
    practicalNote: {
      fr: "Aperçu éditorial : cet audit méthodologique ne remplace pas un avocat ou un expert-comptable et fait partie des domaines d'intervention de l'AFF Expert Pack.",
      en: "Editorial preview: this methodological audit does not replace legal or accounting counsel and is offered under the AFF Expert Pack.",
    },
    relatedOfferCode: "AFF_EXPERT_PACK",
  },
];
