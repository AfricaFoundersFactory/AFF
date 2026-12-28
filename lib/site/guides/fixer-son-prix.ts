import type { Guide } from "../types";

export const fixerPrix: Guide = {
  slug: "fixer-son-prix",
  week: 2,
  scene: 2,
  label: "Fixer ton prix",
  heading: "Fixer ton prix sans le choisir au hasard",
  seoTitle: "Comment fixer son prix en FCFA : méthode et exemple",
  description:
    "Calcule ce que te coûte un client, ce que son problème lui coûte, puis choisis ton prix entre les deux. Méthode et exemple chiffré en francs CFA.",
  lead: "Un prix choisi au feeling te fait travailler à perte ou fait fuir tes clients. Deux calculs et cinq conversations suffisent pour en trouver un qui tient.",
  summary:
    "Ton prix se trouve entre deux chiffres : ce que te coûte un client, et ce que son problème lui coûte. Calcule les deux, choisis un montant entre un cinquième et un tiers de ce que le problème coûte, vérifie qu'il couvre largement tes frais, puis annonce-le à cinq personnes sans le baisser. Leurs réponses te disent s'il faut l'ajuster.",
  published: "2026-12-27",
  updated: "2026-12-27",
  sections: [
    {
      id: "plancher",
      title: "Le plancher : ce que te coûte un client",
      blocks: [
        "Additionne tout ce que tu dépenses pour servir un client, y compris ton temps. C'est le poste que presque tout le monde oublie.",
        {
          table: {
            caption: "Un logiciel de suivi de stock pour boutiques, par client et par mois",
            head: ["Ce que tu paies", "Montant"],
            rows: [
              ["Serveur et outils", "700 F"],
              ["Frais de paiement mobile", "300 F"],
              ["Publicité, ramenée à un client", "1 000 F"],
              ["Une heure de ton temps", "1 500 F"],
              ["**Total**", "**3 500 F**"],
            ],
            example: true,
          },
        },
        "En dessous de 3 500 F, chaque nouveau client t'appauvrit. Tu vends un produit physique ? Ajoute la matière, l'emballage, la livraison et les invendus.",
      ],
    },
    {
      id: "plafond",
      title: "Le plafond : ce que le problème coûte à ton client",
      blocks: [
        "Pose la question directement : « Ce problème te coûte combien, chaque mois ? » Compte l'argent perdu, les heures passées et les ventes ratées.",
        "Dans notre exemple, la gérante perd environ 40 000 F de ventes par mois à cause des ruptures. Personne ne paie 40 000 F pour arrêter d'en perdre 40 000. Mais payer 12 000 F pour en récupérer 40 000, ça se comprend en deux secondes.",
        "Pour un jeu, une marque ou un plaisir, le plafond n'est pas un problème : c'est ce que la personne dépense déjà pour quelque chose de comparable.",
      ],
    },
    {
      id: "choisir",
      title: "Choisir un chiffre entre les deux",
      blocks: [
        "Pour commencer, prends entre un cinquième et un tiers de ce que le problème coûte. C'est un repère, pas une loi. Il laisse à ton client une bonne raison d'acheter, et à toi de quoi vivre.",
        {
          list: [
            "Le problème coûte 40 000 F par mois : ton prix se situe entre 8 000 et 13 000 F.",
            "Tu annonces 12 000 F par mois.",
            "Il te reste 8 500 F par client une fois tes 3 500 F payés.",
            "Avec douze clients, il te reste 102 000 F par mois.",
          ],
        },
        "Regarde ce dernier chiffre. Est-ce que tu peux trouver douze clients ? Est-ce que 102 000 F valent ton temps ? Si la réponse est non, change le client ou l'offre avant de changer le prix.",
      ],
    },
    {
      id: "annoncer",
      title: "Annoncer ton prix, puis te taire",
      blocks: [
        "Un prix se teste à voix haute, devant quelqu'un qui peut dire non.",
        { message: "C'est 12 000 F par mois. On commence cette semaine ?" },
        "Après la question, ne dis plus rien. Le silence te semblera long. Celui qui le comble en premier, c'est souvent toi, et c'est pour proposer une remise que personne n'a demandée.",
        {
          table: {
            caption: "Ce que leurs réponses veulent dire",
            head: ["On te répond", "Tu demandes", "Tu en tires"],
            rows: [
              ["C'est cher.", "Cher par rapport à quoi ?", "Le concurrent réel, souvent un cahier ou un cousin"],
              ["Je vais réfléchir.", "Qu'est-ce qui te manque pour décider ?", "Le doute à lever, rarement le prix"],
              ["D'accord, tout de suite.", "On démarre lundi ?", "Si les cinq disent ça, ton prix est trop bas"],
            ],
          },
        },
      ],
    },
    {
      id: "modele",
      title: "Par mois, à l'unité ou au forfait",
      blocks: [
        {
          table: {
            caption: "Choisir comment tu fais payer",
            head: ["Modèle", "Quand il convient", "Attention à"],
            rows: [
              ["Abonnement", "Le client s'en sert chaque semaine", "Relancer les paiements tous les mois"],
              ["À l'unité", "L'achat est rare ou imprévisible", "Tes revenus changent chaque mois"],
              ["Forfait", "Le résultat est clair et daté", "Écrire ce qui n'est pas compris dedans"],
              ["Commission", "Tu fais gagner de l'argent au client", "Pouvoir vérifier ses ventes"],
            ],
          },
        },
        "Commence avec un seul modèle et un seul prix. Trois formules, au début, obligent ton client à réfléchir à ta place.",
      ],
    },
    {
      id: "erreurs",
      title: "Quatre erreurs qui coûtent cher",
      blocks: [
        {
          list: [
            "**T'aligner sur le moins cher.** Il a peut-être d'autres revenus, ou il est en train de couler.",
            "**Offrir les premiers mois.** Un client gratuit te dit que c'est gratuit, pas que c'est utile.",
            "**Baisser au premier « c'est cher ».** Retire plutôt quelque chose de l'offre. Le prix baisse, sa valeur reste.",
            "**Oublier ton salaire.** Si tu ne le comptes pas, ton entreprise s'arrête le jour où tu es fatigué.",
          ],
        },
        "Ton prix tient devant cinq personnes ? Il est temps de [trouver tes premiers clients](/fr/guides/trouver-ses-premiers-clients).",
      ],
    },
  ],
  questions: [
    {
      q: "Mon concurrent est moins cher. Je baisse ?",
      a: "Demande d'abord à trois de ses clients ce qui leur manque chez lui. Si tu l'apportes, garde ton prix et parle de cette différence. Si tu n'apportes rien de plus, ce n'est pas ton prix qu'il faut revoir, c'est ton offre.",
    },
    {
      q: "Quand est-ce que je peux augmenter ?",
      a: "Quand presque tout le monde accepte sans discuter. Augmente pour les nouveaux clients, garde l'ancien prix quelques mois pour les premiers, et préviens-les à l'avance.",
    },
    {
      q: "Je dois faire une réduction pour les premiers clients ?",
      a: "Si tu en fais une, demande quelque chose en échange : un retour écrit chaque semaine, deux contacts, ou un paiement de trois mois d'avance. Et donne une date de fin.",
    },
    {
      q: "Est-ce que je dois afficher mon prix ?",
      a: "Oui, si tu vends la même chose à tout le monde. Les curieux se filtrent seuls, et tu passes ton temps avec ceux qui peuvent payer. Sur devis, donne au moins un prix de départ.",
    },
  ],
};
