import type { Article } from "./types";

/**
 * Programmes a founder can join in Côte d'Ivoire. Every fact about another
 * organisation comes from its own site or the press, listed in `sources` and
 * read on the `updated` date. Check them again before each new cohort, and
 * keep the tone neutral: AFF is one of the options, and the page says so.
 */
export const PROGRAMMES: Article = {
  slug: "accompagnement-startup-cote-d-ivoire",
  heading: "Accompagnement startup en Côte d'Ivoire : comment choisir",
  seoTitle: "Accompagnement startup en Côte d'Ivoire : prix et choix",
  description:
    "Incubateur, accélérateur ou coaching à Abidjan et en ligne : durées, prix et publics comparés, pour choisir l'accompagnement adapté à ton projet.",
  lead: "Incubateur, accélérateur, formation certifiante, coaching : les mots se ressemblent, pas ce que tu en retires. Voici comment choisir selon l'étape où tu en es.",
  summary:
    "Tu as une idée ou une première version sans vente : cherche un programme court qui te met face à des clients. Tu as des clients qui paient et une équipe : vise un accélérateur. Tu prépares une levée de fonds : choisis un programme relié à des investisseurs. À Abidjan, les tarifs que nous avons trouvés vont de 50 000 F pour quatre semaines à 5 000 € pour huit mois.",
  published: "2026-12-27",
  updated: "2026-12-28",
  sections: [
    {
      id: "transparence",
      title: "Qui écrit cette page",
      blocks: [
        "Africa Founders Factory propose deux des programmes cités, le Sprint AFF et le Programme Startup. Les informations sur les autres viennent de leur site ou de la presse, et nous les avons relues le 27 décembre 2026. Les dates et les conditions changent : vérifie toujours auprès de l'organisateur avant de t'engager.",
      ],
    },
    {
      id: "comparer",
      title: "Six programmes côte à côte",
      blocks: [
        {
          table: {
            caption: "Programmes d'accompagnement en Côte d'Ivoire, relevés le 27 décembre 2026",
            head: ["Programme", "Pour qui", "Durée et format", "Prix"],
            rows: [
              [
                "**[Sprint AFF](/fr)**, Africa Founders Factory",
                "Porteurs de projet, de l'idée aux premières ventes, dans tous les domaines",
                "4 semaines, 8 séances en direct, en ligne, groupe de 10",
                "50 000 F",
              ],
              [
                "**[Programme Startup](/fr/startups)**, Africa Founders Factory",
                "Startups qui ont des clients et préparent une levée de fonds",
                "8 semaines, 8 séances individuelles, en ligne",
                "600 000 F",
              ],
              [
                "**[Catalyse](https://fr.apanews.net/technologies/rci-un-accompagnement-en-ligne-pour-entrepreneurs-lance/)**, Impact Hub Abidjan et Hub Ivoire Tech",
                "Aspirants entrepreneurs et dirigeants, avec au moins une moitié de places visées hors d'Abidjan",
                "8 semaines en ligne, puis environ deux mois de prototypage, cohortes de 180",
                "Non précisé dans l'article",
              ],
              [
                "**[HEC Challenge+ Abidjan](https://www.hec.edu/fr/hec-institute/innovation-entrepreneurship/nos-centres/centre-deep-tech/hec-challenge-plus-abidjan)**, HEC Paris",
                "Projets à fort potentiel et sociétés déjà créées",
                "8 mois, 24 jours de séminaire à Abidjan et en ligne, certifiant",
                "5 000 € pour un porteur, soit environ 3,3 millions F",
              ],
              [
                "**[Programme d'appui à l'écosystème des startups](https://fr.allafrica.com/stories/202607020146.html)**, CDC-CI Capital et Agence Emploi Jeunes",
                "Startups qui préparent une levée de fonds : 150 en formation, puis 20 suivies de près",
                "Plusieurs semaines de formation, puis un suivi intensif",
                "Non précisé dans l'article",
              ],
              [
                "**[Orange Fab](https://www.fratmat.info/article/227281/focus/programme-dacceleration-orange-fab-didier-any-exhorte-les-startups-a-candidater-pour-la-saison-8-publi-info)**, Orange Côte d'Ivoire",
                "Startups déjà solides, installées dans le pays et prêtes à travailler avec Orange",
                "Une saison d'accélération, sur appel à candidatures",
                "Un appui financier de 10 millions F était annoncé en 2023",
              ],
            ],
          },
        },
        "Catalyse a clos ses inscriptions le 22 juillet 2026 pour sa première édition. HEC Challenge+ ouvre une promotion par an, de février à novembre.",
      ],
    },
    {
      id: "differences",
      title: "Incubateur, accélérateur, coaching : la différence",
      blocks: [
        {
          list: [
            "**Un incubateur** t'aide à transformer une idée en entreprise : modèle économique, statuts, équipe. Compte plusieurs mois, souvent avec d'autres porteurs de projet.",
            "**Un accélérateur** prend une entreprise qui vend déjà et cherche à la faire grandir vite, grâce à des partenaires, un financement ou un grand groupe.",
            "**Un coaching** travaille sur tes décisions à toi. Quelqu'un lit tes chiffres, te répond et te demande des comptes chaque semaine.",
            "**Une formation certifiante** te donne une méthode complète et un diplôme. Elle demande plus de temps et un vrai budget.",
          ],
        },
        "On peut enchaîner. Un accélérateur te demandera des preuves de vente : un programme court sert justement à les réunir.",
      ],
    },
    {
      id: "selon-ton-etape",
      title: "Quoi choisir selon ton étape",
      blocks: [
        {
          table: {
            caption: "Un point de départ selon ta situation",
            head: ["Tu en es où", "Ce dont tu as besoin", "Regarde d'abord"],
            rows: [
              ["Une idée, rien de construit", "Savoir si quelqu'un en veut", "Nos guides gratuits, puis un sprint ou un incubateur"],
              ["Une première version, pas de vente", "Un prix et tes premiers clients", "Un sprint court, avec des preuves à rendre"],
              ["Des clients qui paient", "Vendre plus sans te noyer", "Un accélérateur ou un coaching individuel"],
              ["Une levée de fonds en vue", "Un dossier solide et des contacts", "Un programme relié à des investisseurs, et notre guide [qui finance les startups](/fr/guides/lever-des-fonds-cote-d-ivoire)"],
              ["Un projet scientifique ou industriel", "Une méthode longue et un réseau", "Une formation certifiante"],
            ],
          },
        },
      ],
    },
    {
      id: "prix",
      title: "Combien coûte un accompagnement de startup",
      blocks: [
        "Voici les tarifs affichés publiquement dans les sources que nous avons lues :",
        {
          list: [
            "**20 000 F** pour une heure de séance individuelle avec Marouane Jebbar, chez AFF.",
            "**50 000 F** pour le Sprint AFF, quatre semaines en groupe de dix.",
            "**75 000 F** pour le Diagnostic investisseur d'AFF, un rapport écrit et une heure en direct.",
            "**600 000 F** pour le Programme Startup d'AFF, huit semaines en individuel.",
            "**5 000 €** pour HEC Challenge+ Abidjan avec un seul porteur, 4 000 € chacun à deux et 3 000 € chacun à trois.",
          ],
        },
        "Un programme sans frais n'est pas forcément gratuit pour toi. Demande s'il prend des parts de ton entreprise, combien d'heures il te réclame et ce qui se passe si tu arrêtes.",
      ],
    },
    {
      id: "questions-a-poser",
      title: "Sept questions à poser avant de t'inscrire",
      blocks: [
        {
          ordered: true,
          list: [
            "Qui va travailler sur mon projet, et combien de temps par semaine ?",
            "Qu'est-ce que j'aurai produit à la fin ?",
            "Combien de projets suivez-vous en même temps ?",
            "Est-ce que vous prenez des parts, un pourcentage ou une exclusivité ?",
            "Qui verra mes chiffres et mon idée ?",
            "Je peux parler à quelqu'un qui a suivi le programme ?",
            "Que se passe-t-il si je rate une séance ou si j'arrête ?",
          ],
        },
        "Pour une première promotion, comme la Promo 01 du Sprint AFF, il n'y a pas encore d'anciens à appeler. Demande alors qui est le coach, et vérifie son parcours. [Celui de Marouane Jebbar est ici](/fr/marouane-jebbar), avec ses sources.",
      ],
    },
    {
      id: "hors-cote-d-ivoire",
      title: "Tu n'es pas en Côte d'Ivoire",
      blocks: [
        "Un programme en ligne se suit de partout, si les horaires te conviennent. Les séances du Sprint AFF commencent à 21 h à Abidjan, Dakar, Bamako, Ouagadougou, Conakry et Lomé, et à 22 h à Cotonou, Niamey, Douala et Libreville.",
        "Certains programmes demandent d'être installé en Côte d'Ivoire, comme Orange Fab. Lis cette condition en premier.",
      ],
    },
  ],
  questions: [
    {
      q: "Quel est le prix d'un coaching de startup à Abidjan ?",
      a: "Chez Africa Founders Factory, une heure en individuel coûte 20 000 F et le Sprint de quatre semaines en groupe 50 000 F. HEC Challenge+ Abidjan, une formation certifiante de huit mois, affiche 5 000 € pour un porteur. Les autres programmes cités ici ne publient pas de tarif dans les sources que nous avons lues.",
    },
    {
      q: "Je peux me faire accompagner avec une simple idée ?",
      a: "Oui. C'est le moment où une erreur coûte le moins cher. Choisis un programme qui t'envoie parler à des clients dès la première semaine, avant toute dépense.",
    },
    {
      q: "Il faut habiter à Abidjan ?",
      a: "Non pour les programmes en ligne, comme le Sprint AFF ou Catalyse. HEC Challenge+ prévoit des séminaires de trois jours par mois à Abidjan.",
    },
    {
      q: "Je peux suivre un sprint et candidater à un incubateur ensuite ?",
      a: "Oui, et c'est un bon ordre. Tu arrives avec des conversations de clients, un prix testé et un pitch répété : de quoi remplir un dossier avec des faits.",
    },
  ],
  sources: [
    { label: "APAnews, Côte d'Ivoire : un accompagnement en ligne pour entrepreneurs (juillet 2026)", url: "https://fr.apanews.net/technologies/rci-un-accompagnement-en-ligne-pour-entrepreneurs-lance/" },
    { label: "HEC Paris, page du programme Challenge+ Abidjan", url: "https://www.hec.edu/fr/hec-institute/innovation-entrepreneurship/nos-centres/centre-deep-tech/hec-challenge-plus-abidjan" },
    { label: "AllAfrica, programme d'appui à l'écosystème des startups (juillet 2026)", url: "https://fr.allafrica.com/stories/202607020146.html" },
    { label: "Fraternité Matin, Orange Fab saison 8 (publi-information, février 2023)", url: "https://www.fratmat.info/article/227281/focus/programme-dacceleration-orange-fab-didier-any-exhorte-les-startups-a-candidater-pour-la-saison-8-publi-info" },
  ],
};
