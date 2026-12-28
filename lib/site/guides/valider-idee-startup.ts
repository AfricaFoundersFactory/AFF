import type { Guide } from "../types";

export const validerIdee: Guide = {
  slug: "valider-idee-startup",
  week: 1,
  scene: 1,
  label: "Valider ton idée",
  heading: "Valider ton idée avant de dépenser un franc",
  seoTitle: "Valider une idée de startup avec dix conversations",
  description:
    "Qui interroger, quelles questions poser, quoi noter : la méthode pour savoir en une semaine si ton idée de projet mérite que tu investisses dedans.",
  lead: "Avant de coder, d'imprimer ou de louer un local, parle à dix personnes qui vivent le problème. En une semaine, tu sais si ton idée mérite la suite.",
  summary:
    "Pour valider une idée, parle à dix personnes qui ont le problème que tu veux régler, sans leur présenter ton projet. Demande-leur comment elles font aujourd'hui, ce que ça leur coûte et quand c'est arrivé pour la dernière fois. Si la plupart dépensent déjà de l'argent ou du temps pour s'en sortir, passe au prix. Sinon, change de client ou de problème.",
  published: "2026-12-27",
  updated: "2026-12-27",
  sections: [
    {
      id: "a-qui-parler",
      title: "À qui parler",
      blocks: [
        "Choisis un seul type de client, et décris-le jusqu'à pouvoir le trouver dans la rue. « Les commerçants » ne t'aide pas. « Les gérantes de boutiques de pagnes d'Adjamé qui ont au moins une vendeuse » te dit où aller demain matin.",
        "Ta famille et tes amis ne comptent pas. Ils t'aiment, donc ils te diront que c'est une bonne idée.",
        "Pour trouver dix personnes :",
        {
          list: [
            "Écris le nom de trois personnes que tu connais déjà dans ce métier.",
            "Demande à chacune deux contacts, à la fin de la conversation.",
            "Va sur place : marché, zone industrielle, campus, salle de sport. Vise les heures creuses.",
            "Entre dans les groupes WhatsApp et Facebook du métier, et écris en privé plutôt qu'à tout le groupe.",
          ],
        },
        "Tu travailles depuis Dakar, Cotonou ou Lomé ? La méthode est la même. Seuls les lieux changent.",
      ],
    },
    {
      id: "message",
      title: "Le message pour obtenir dix minutes",
      blocks: [
        "Dis tout de suite que tu ne vends rien, et demande peu de temps.",
        {
          message:
            "Bonjour Awa, je travaille sur les ruptures de stock dans les boutiques. Je n'ai rien à vendre. Tu m'accordes dix minutes au téléphone cette semaine, pour me raconter comment tu fais aujourd'hui ?",
        },
        "Préfère la voix à l'écrit. Au téléphone, tu entends les hésitations et les agacements, et ce sont eux qui t'apprennent le plus.",
      ],
    },
    {
      id: "questions-a-poser",
      title: "Les six questions à poser",
      blocks: [
        "Elles portent toutes sur ce qui s'est déjà passé. Le futur, les gens l'imaginent en mieux. Le passé, ils l'ont payé.",
        {
          ordered: true,
          list: [
            "Raconte-moi la dernière fois que ce problème t'est arrivé.",
            "Tu as fait quoi pour t'en sortir ?",
            "Ça t'a coûté combien, en argent et en temps ?",
            "Ça arrive tous les combien ?",
            "Tu as déjà essayé une autre solution ? Pourquoi tu as arrêté ?",
            "Qui d'autre vit la même chose et accepterait de me parler ?",
          ],
        },
        "Ensuite, tais-toi. Si la personne parle les trois quarts du temps, c'est une bonne conversation.",
      ],
    },
    {
      id: "questions-pieges",
      title: "Les questions qui te mentent",
      blocks: [
        "Certaines questions donnent des réponses agréables et inutiles. Remplace-les.",
        {
          table: {
            caption: "Trois questions pièges et leur remplaçante",
            head: ["Question piège", "Ce que tu récoltes", "Demande plutôt"],
            rows: [
              ["Tu aimes mon idée ?", "Un compliment", "Comment tu fais aujourd'hui ?"],
              ["Tu l'achèterais ?", "Un oui de politesse", "La dernière fois, tu as payé combien ?"],
              ["Tu paierais combien ?", "Un chiffre au hasard", "Ce problème te coûte combien par mois ?"],
            ],
          },
        },
      ],
    },
    {
      id: "noter",
      title: "Quoi noter, et comment",
      blocks: [
        "Note pendant l'appel, ou dans les cinq minutes qui suivent. Garde les mots exacts de la personne : ils te serviront à écrire ta page de vente et tes messages.",
        {
          table: {
            caption: "Une fiche de conversation remplie",
            head: ["Ce que tu notes", "Exemple"],
            rows: [
              ["Qui", "Awa, boutique de pagnes, deux vendeuses"],
              ["La dernière fois", "Samedi : le wax bleu manquait, trois clientes sont reparties"],
              ["Ce qu'elle fait", "Un cahier, relu le dimanche soir"],
              ["Ce que ça coûte", "Environ 40 000 F de ventes perdues par mois"],
              ["Ses mots", "« Je découvre le trou quand la cliente est devant moi. »"],
            ],
            example: true,
          },
        },
      ],
    },
    {
      id: "decider",
      title: "Lire tes dix fiches et décider",
      blocks: [
        "Étale les dix fiches et cherche ce qui revient.",
        {
          list: [
            "**Tu continues** si la plupart ont vécu le problème ces trente derniers jours et dépensent déjà quelque chose pour le régler.",
            "**Tu resserres** si les réponses partent dans tous les sens. Ton client est trop large : garde les trois personnes qui souffrent le plus et cherches-en sept qui leur ressemblent.",
            "**Tu changes** si personne ne se souvient de la dernière fois. Le problème est réel dans ta tête, pas dans leur semaine.",
          ],
        },
        "Changer à ce moment-là est une bonne nouvelle. Tu as perdu une semaine, pas six mois d'économies.",
        "Tu continues ? L'étape suivante consiste à [fixer ton prix](/fr/guides/fixer-son-prix).",
      ],
    },
  ],
  questions: [
    {
      q: "Dix conversations, c'est vraiment assez ?",
      a: "Pour une première décision, oui. Quand les trois dernières personnes te racontent la même chose que les premières, tu as compris l'essentiel. Si chaque conversation t'apprend encore du neuf, ton client est trop large.",
    },
    {
      q: "Et si quelqu'un me vole mon idée ?",
      a: "Dans ces conversations, tu ne présentes pas ton projet. Tu poses des questions sur leur quotidien. Personne ne repart avec ton idée, et toi tu repars avec leurs réponses.",
    },
    {
      q: "Mon projet est un jeu ou une marque. Il n'y a pas de problème à régler.",
      a: "Il y a une habitude. Demande à quoi la personne a joué ou ce qu'elle a acheté ces trente derniers jours, combien elle a dépensé, et pourquoi elle a arrêté. Tu cherches la même chose : une dépense réelle, pas une envie.",
    },
    {
      q: "J'ai déjà une première version. C'est trop tard ?",
      a: "Non. Pose les mêmes questions, sans montrer ta version avant la fin. Tu découvriras souvent qu'une seule de ses fonctions compte vraiment pour eux.",
    },
  ],
};
