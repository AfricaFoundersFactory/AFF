import type { Guide } from "../types";

export const pitchInvestisseur: Guide = {
  slug: "pitch-investisseur",
  week: 4,
  scene: 4,
  label: "Préparer ton pitch",
  heading: "Préparer ton pitch pour un investisseur",
  seoTitle: "Préparer un pitch pour un investisseur : plan et questions",
  description:
    "Dix diapositives, cinq chiffres à connaître et les vingt questions qu'on te posera : prépare ton pitch pour un investisseur ou un incubateur.",
  lead: "Un investisseur ne finance pas une présentation. Il finance quelqu'un qui connaît ses clients, ses chiffres et ses risques. Voici comment arriver prêt.",
  summary:
    "Un pitch tient en dix diapositives et trois à cinq minutes : le problème, le client, la solution, les preuves, le prix, le marché, les concurrents, l'équipe, le montant demandé et ce qu'il permettra de prouver. Le plus important vient après. Connais par cœur cinq chiffres et prépare tes réponses aux vingt questions qui suivent.",
  published: "2026-12-27",
  updated: "2026-12-28",
  sections: [
    {
      id: "a-qui",
      title: "À qui tu parles change ce que tu dis en premier",
      blocks: [
        {
          table: {
            caption: "Ce que chacun veut savoir avant le reste",
            head: ["En face de toi", "Sa première question", "Commence par"],
            rows: [
              ["Un incubateur", "Est-ce que tu avances vite ?", "Ce que tu as fait ces quatre dernières semaines"],
              ["Un business angel", "Est-ce que je te fais confiance ?", "Pourquoi toi, et tes premiers clients"],
              ["Un fonds", "Est-ce que ça peut devenir très grand ?", "Tes ventes et la taille du marché"],
              ["Un proche qui a de l'argent à placer", "Quand est-ce que je le revois ?", "Ta marge et un calendrier honnête"],
            ],
          },
        },
      ],
    },
    {
      id: "dix-diapositives",
      title: "Les dix diapositives",
      blocks: [
        "Une idée par diapositive, une phrase en titre, très peu de texte. Si la diapositive se comprend sans toi, elle est trop chargée.",
        {
          ordered: true,
          list: [
            "**Le problème.** Une histoire vraie, avec une personne et un montant.",
            "**Le client.** Qui il est, où il est, combien ils sont.",
            "**La solution.** Ce qui change pour lui, en une image.",
            "**Les preuves.** Clients payants, conversations menées, commandes, renouvellements.",
            "**Le prix.** Ce que tu factures et ce qu'il te reste.",
            "**Le marché.** Un calcul qui part du nombre de clients, pas d'un milliard trouvé en ligne.",
            "**Les concurrents.** Y compris le cahier, le cousin et ne rien faire.",
            "**L'équipe.** Ce que chacun a déjà réussi en lien avec ce projet.",
            "**La demande.** Le montant, et ce que tu achètes avec.",
            "**La suite.** Ce que cet argent te permettra de prouver, et à quelle date.",
          ],
        },
      ],
    },
    {
      id: "chiffres",
      title: "Les cinq chiffres à connaître par cœur",
      blocks: [
        "On te les demandera, parfois en t'interrompant. Voici ceux de notre logiciel de suivi de stock :",
        {
          table: {
            caption: "Les cinq chiffres, sur un mois",
            head: ["Chiffre", "Calcul", "Résultat"],
            rows: [
              ["Clients payants", "Ceux qui ont payé ce mois-ci", "12"],
              ["Revenu", "12 clients à 12 000 F", "144 000 F"],
              ["Coût des clients", "12 clients à 3 500 F", "42 000 F"],
              ["Ce qu'il reste", "144 000 F moins 42 000 F", "102 000 F"],
              ["Ce que coûte un nouveau client", "Publicité et temps, divisés par les nouveaux clients", "À mesurer chaque mois"],
            ],
            example: true,
          },
        },
        "Si un de ces chiffres te manque, dis-le. Le guide [fixer ton prix](/fr/guides/fixer-son-prix) t'aide à les calculer.",
      ],
    },
    {
      id: "vingt-questions",
      title: "Les vingt questions les plus fréquentes",
      blocks: [
        "Écris une réponse de deux phrases à chacune, puis fais-toi interroger dans le désordre.",
        {
          title: "Sur tes clients",
          list: [
            "Combien ont payé ?",
            "Pourquoi ils ont choisi ton offre ?",
            "Qui est parti, et pourquoi ?",
            "Comment tu en trouves de nouveaux ?",
            "Lequel je peux appeler ?",
          ],
        },
        {
          title: "Sur l'argent",
          list: [
            "Combien tu gagnes sur un client ?",
            "Combien tu dépenses par mois ?",
            "Tu tiens combien de temps sans investisseur ?",
            "Pourquoi ce montant ?",
            "Que se passe-t-il si tu n'en reçois que la moitié ?",
          ],
        },
        {
          title: "Sur le marché",
          list: [
            "Combien de clients peuvent payer ce prix ?",
            "Qui fait déjà la même chose ?",
            "Pourquoi maintenant ?",
            "Qu'est-ce qui empêche un grand groupe de te copier ?",
            "Quel pays après celui-ci ?",
          ],
        },
        {
          title: "Sur toi et ton équipe",
          list: [
            "Pourquoi toi ?",
            "Qui fait quoi ?",
            "Vous y êtes à plein temps ?",
            "Quel est le plus gros risque ?",
            "Quelle a été ta plus grosse erreur, et qu'est-ce que tu as changé ?",
          ],
        },
      ],
    },
    {
      id: "sans-reponse",
      title: "Quand tu n'as pas la réponse",
      blocks: [
        "Une réponse inventée se voit, et elle coûte plus cher qu'un aveu.",
        { message: "Je n'ai pas ce chiffre. Je le calcule ce soir et je vous l'envoie demain avant midi." },
        "Puis tiens parole. L'investisseur vient d'apprendre comment tu travailles.",
      ],
    },
    {
      id: "repeter",
      title: "Répéter jusqu'à ce que ce soit simple",
      blocks: [
        {
          list: [
            "Filme-toi avec ton téléphone, trois fois de suite. Garde la troisième.",
            "Présente à quelqu'un qui ne connaît pas ton métier. S'il peut te répéter l'idée, elle est claire.",
            "Demande à un ami de t'interrompre toutes les trente secondes.",
            "Prépare une version d'une minute, une de trois minutes et une de dix.",
          ],
        },
        "Et avant de chercher un investisseur, vérifie que tu en as besoin. Tes clients sont la seule source d'argent qui ne te demande pas de parts.",
        "Si tu en as besoin, prépare la suite : [qui finance les startups en Côte d'Ivoire](/fr/guides/lever-des-fonds-cote-d-ivoire), et [les documents qu'on te demandera](/fr/guides/data-room-startup).",
      ],
    },
  ],
  questions: [
    {
      q: "Il me faut un business plan de quarante pages ?",
      a: "Rarement pour un premier rendez-vous. Dix diapositives, une page de chiffres et tes preuves de vente suffisent pour ouvrir la discussion. Certains concours et certaines banques demandent un dossier complet : lis leur règlement.",
    },
    {
      q: "Je fais signer un accord de confidentialité avant de présenter ?",
      a: "Beaucoup d'investisseurs refusent de signer avant un premier échange. Montre donc ce que tu fais et ce que tu as prouvé, sans livrer ta recette. Si la discussion avance, l'accord devient normal.",
    },
    {
      q: "Je n'ai pas encore de clients. Je peux quand même pitcher ?",
      a: "Oui, à un incubateur ou à un proche. Remplace les ventes par tes conversations avec des clients possibles, et dis clairement ce que tu vas prouver dans les trois prochains mois.",
    },
    {
      q: "Combien je dois demander ?",
      a: "De quoi atteindre une preuve précise, avec quelques mois de marge. « 6 millions pour passer de 12 à 100 clients en neuf mois » se discute. « 6 millions pour développer le projet » ne se discute pas.",
    },
  ],
};
