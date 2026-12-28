import type { Guide } from "../types";

export const dataRoom: Guide = {
  slug: "data-room-startup",
  scene: 5,
  label: "Ranger ta data room",
  heading: "Data room de startup : la liste des documents à préparer",
  seoTitle: "Data room de startup : la liste des documents",
  description:
    "Les huit dossiers d'une data room, document par document, avec les pièces demandées en Côte d'Ivoire et l'ordre dans lequel les ouvrir à un investisseur.",
  lead: "Une data room est le dossier en ligne où un investisseur vérifie ce que tu lui as dit. S'il doit te réclamer chaque pièce, il doute. Voici tout ce qu'elle contient.",
  summary:
    "Une data room de startup tient en huit dossiers : présentation, société, capital, finances, clients, équipe, produit et propriété, impôts et conformité. En Côte d'Ivoire, prépare d'abord les statuts, le registre du commerce, les états financiers, l'attestation de régularité fiscale, l'attestation CNPS et le dépôt de ta marque à l'OAPI. Ouvre-la en trois temps, et garde les noms de tes clients pour la fin.",
  published: "2026-12-28",
  updated: "2026-12-28",
  sections: [
    {
      id: "a-quoi-ca-sert",
      title: "À quoi sert une data room",
      blocks: [
        "Quand un investisseur est intéressé, il vérifie. Cette étape s'appelle l'audit, ou la due diligence. Il lit tes contrats, refait tes calculs et cherche ce que tu n'as pas dit.",
        "Une data room bien rangée répond avant la question. Elle montre aussi comment tu diriges : un fondateur qui retrouve ses statuts en dix secondes tient probablement ses comptes.",
      ],
    },
    {
      id: "documents",
      title: "Les huit dossiers, document par document",
      blocks: [
        "Crée huit dossiers numérotés, dans cet ordre. La troisième colonne dit ce que l'investisseur cherche.",
        {
          table: {
            caption: "Le contenu d'une data room de startup",
            head: ["Dossier", "Documents", "Ce qu'on y cherche"],
            rows: [
              ["**1. Présentation**", "Pitch deck, résumé d'une page, démonstration du produit", "Comprendre vite, et avec les mêmes chiffres partout"],
              ["**2. Société**", "Statuts à jour, registre du commerce (RCCM), procès-verbaux d'assemblée, pièces des dirigeants", "Qui a le droit de signer"],
              ["**3. Capital**", "Table de capitalisation, pacte d'associés, prêts entre associés, promesses de parts", "Qui possède quoi, et les surprises"],
              ["**4. Finances**", "États financiers, relevés bancaires, budget, prévisions sur trois ans, dettes", "Combien de mois il te reste"],
              ["**5. Clients**", "Contrats signés, chiffre d'affaires par client, liste des clients partis, commandes en attente", "Si les ventes sont réelles et si elles reviennent"],
              ["**6. Équipe**", "Organigramme, contrats de travail, salaires, accords avec les prestataires", "Qui est indispensable, et s'il peut partir"],
              ["**7. Produit et propriété**", "Dépôt de marque, noms de domaine, cession des droits sur le code et le logo, plan du produit", "Que la société possède ce qu'elle vend"],
              ["**8. Impôts et conformité**", "Attestations fiscale et sociale, licences du métier, données personnelles, assurances, litiges", "Ce qui pourrait coûter cher demain"],
            ],
          },
        },
      ],
    },
    {
      id: "cote-d-ivoire",
      title: "Les pièces propres à la Côte d'Ivoire",
      blocks: [
        {
          list: [
            "**Statuts et pacte d'associés**, conformes au droit OHADA. La SAS laisse plus de liberté pour faire entrer un investisseur que la SARL.",
            "**Extrait du RCCM**, le registre du commerce et du crédit mobilier, avec les dernières modifications.",
            "**États financiers au format SYSCOHADA** : bilan, compte de résultat, flux de trésorerie et notes.",
            "**Attestation de régularité fiscale**, délivrée par la Direction générale des Impôts.",
            "**Attestation de la CNPS**, pour les cotisations de tes salariés.",
            "**Certificat de dépôt de marque à l'OAPI**. Un seul dépôt couvre tous ses pays membres, dont la Côte d'Ivoire, le Sénégal et le Cameroun.",
            "**Démarches auprès de l'ARTCI**, si tu traites des données personnelles. La loi n° 2013-450 les encadre.",
            "**Label startup numérique**, si tu l'as. Il peut ouvrir des avantages fiscaux : nous en parlons dans [lever des fonds en Côte d'Ivoire](/fr/guides/lever-des-fonds-cote-d-ivoire).",
          ],
        },
      ],
    },
    {
      id: "trois-temps",
      title: "Ouvre-la en trois temps",
      blocks: [
        "Tout montrer au premier rendez-vous est une erreur. Un curieux n'a pas besoin de tes contrats.",
        {
          table: {
            caption: "Quoi montrer, et à quel moment",
            head: ["Moment", "Ce que tu ouvres", "Ce que tu gardes"],
            rows: [
              ["**Premier échange**", "La présentation et le résumé d'une page", "Tout le reste"],
              ["**Intérêt confirmé**", "Société, capital, finances, équipe sans les noms", "Les contrats clients et les salaires nominatifs"],
              ["**Offre écrite reçue**", "Le dossier complet, après un accord de confidentialité", "Les mots de passe et le code source, toujours"],
            ],
          },
        },
        "Remplace les noms de tes clients par « Client A » et « Client B » jusqu'à l'offre écrite. Un investisseur sérieux le comprend.",
      ],
    },
    {
      id: "ranger",
      title: "La ranger en une journée",
      blocks: [
        {
          ordered: true,
          list: [
            "Crée les huit dossiers dans un espace en ligne que ta société contrôle, pas sur le compte d'un associé.",
            "Dépose ce que tu as déjà. Mets une feuille « À venir le… » à la place de ce qui manque.",
            "Nomme chaque fichier de la même façon : année, mois, contenu. « 2026-11 États financiers » se retrouve, « final v3 » se perd.",
            "Vérifie que le chiffre d'affaires est le même dans la présentation, les comptes et la liste des clients.",
            "Donne un accès personnel à chaque lecteur, en lecture seule, et retire-le quand la discussion s'arrête.",
          ],
        },
        "Ensuite, une heure par mois suffit pour la tenir à jour.",
      ],
    },
    {
      id: "erreurs",
      title: "Cinq erreurs qui font fuir",
      blocks: [
        {
          list: [
            "Des chiffres différents d'un document à l'autre.",
            "Un logo ou un code fait par un prestataire qui ne t'a jamais cédé ses droits par écrit.",
            "Une marque déposée au nom du fondateur, ou pas déposée du tout.",
            "Un associé parti qui détient encore une grosse part du capital.",
            "Une dette ou un litige découvert par l'investisseur au lieu d'être annoncé par toi.",
          ],
        },
        "Un problème annoncé se négocie. Le même problème caché arrête la discussion.",
      ],
    },
  ],
  questions: [
    {
      q: "Quand faut-il créer sa data room ?",
      a: "Avant de contacter le premier investisseur, trois mois avant si tu peux. Une attestation ou un dépôt de marque prend du temps, et personne ne t'attendra.",
    },
    {
      q: "Quel outil utiliser pour une data room ?",
      a: "Un dossier partagé bien réglé suffit pour une première levée : accès personnel, lecture seule, téléchargement bloqué si possible. Les logiciels spécialisés deviennent utiles quand plusieurs fonds lisent en même temps.",
    },
    {
      q: "Ma startup n'a pas encore d'états financiers. Que mettre ?",
      a: "Tes relevés bancaires, un tableau mensuel des recettes et des dépenses, et la date à laquelle ton comptable livrera les premiers comptes. Dis-le clairement dans une note.",
    },
    {
      q: "Un investisseur peut-il refuser de signer un accord de confidentialité ?",
      a: "Oui, beaucoup refusent au premier échange. Montre alors seulement la présentation. L'accord devient normal quand il demande les contrats et les comptes détaillés.",
    },
  ],
  sources: [
    { label: "OHADA, textes du droit des affaires, dont l'Acte uniforme sur les sociétés commerciales", url: "https://www.ohada.org/" },
    { label: "OAPI, Organisation africaine de la propriété intellectuelle", url: "https://www.oapi.int/" },
    { label: "Autorité ivoirienne de protection des données (ARTCI)", url: "https://www.autoritedeprotection.ci/" },
  ],
};
