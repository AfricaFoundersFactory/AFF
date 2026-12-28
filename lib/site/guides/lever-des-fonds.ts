import type { Guide } from "../types";

/** Every amount comes from a page listed in `sources`, read on the `updated` date. Check them again twice a year. */
export const leverDesFonds: Guide = {
  slug: "lever-des-fonds-cote-d-ivoire",
  scene: 6,
  label: "Lever des fonds en Côte d'Ivoire",
  heading: "Lever des fonds en Côte d'Ivoire : qui finance les startups, et combien",
  seoTitle: "Lever des fonds en Côte d'Ivoire : qui finance, combien",
  description:
    "Fonds, montants et conditions relevés en décembre 2026 : CDC-CI Capital, Comoé Capital, MStudio, Agence Emploi Jeunes, et le label startup numérique.",
  lead: "Une bonne startup qui frappe à la mauvaise porte perd six mois. Voici qui finance quoi en Côte d'Ivoire, avec les montants publiés, et ce qu'on te demandera.",
  summary:
    "En Côte d'Ivoire, CDC-CI Capital annonce des tickets de 10 à 100 millions F, et Comoé Capital de 20 à 300 millions F. MStudio met 15 000 € pour tester une idée, puis peut aller jusqu'à 750 000 €. Avant de les contacter, il te faut des clients qui paient, une société en règle et un montant justifié ligne par ligne. Le label startup numérique donne trois ans d'exonération d'impôt sur les bénéfices.",
  published: "2026-12-28",
  updated: "2026-12-28",
  sections: [
    {
      id: "qui-finance",
      title: "Qui finance les startups en Côte d'Ivoire",
      blocks: [
        {
          table: {
            caption: "Montants publiés, relevés le 28 décembre 2026",
            head: ["Qui", "Montant annoncé", "Sous quelle forme", "Pour qui"],
            rows: [
              [
                "**[CDC-CI Capital](https://cdccapital.ci/cdc-ci-capital-et-agence-emploi-jeunes-aej-ont-officiellement-signe-une-convention-de-financement-dans-le-cadre-du-programme-dappui-a-lecosysteme-des-startups/)**",
                "10 à 100 millions F",
                "Une part minoritaire de ton capital, sans dette",
                "Startups en amorçage",
              ],
              [
                "**[Comoé Capital](https://ietp.com/en/associed-fund/como%C3%A9-capital?page=1)**",
                "20 à 300 millions F",
                "Une part minoritaire, ou un prêt d'actionnaire à long terme",
                "PME et startups de tous les secteurs et de toutes les régions",
              ],
              [
                "**[MStudio](https://techcabal.com/fr/2025/09/15/ask-an-investor-mstudio/)**",
                "15 000 € pour trois mois de test, puis 750 000 € si le comité accepte",
                "Un studio : son équipe construit la startup avec toi",
                "Modèles déjà éprouvés ailleurs en Afrique",
              ],
              [
                "**[Agence Emploi Jeunes](https://www.koaci.com/index.php/article/2026/05/21/cote-divoire/politique/cote-divoire-la-3e-edition-de-la-foire-nationale-de-lemploi-transforme-les-reves-des-jeunes-en-projets-finances_196828.html)**",
                "De 962 000 F à 16 millions F pour quinze projets, en mai 2026",
                "Un appui au projet, selon le dispositif",
                "Jeunes porteurs de projet",
              ],
            ],
          },
        },
        "Au-dessus de ces montants, ce sont surtout des fonds régionaux. La plus grosse levée ivoirienne connue reste celle de Djamo : 17 millions de dollars en avril 2025.",
        "Garde la mesure du marché. Sur les levées africaines de plus de 500 000 dollars recensées en 2025 et 2026, la Côte d'Ivoire pèse 1,7 %. Lever est possible, mais rare : construis une entreprise qui tient aussi sans investisseur.",
      ],
    },
    {
      id: "pret",
      title: "Es-tu prêt à lever",
      blocks: [
        "Coche ces six lignes avant d'envoyer le premier message.",
        {
          list: [
            "Des clients paient, et une partie revient.",
            "Tu sais ce que coûte un nouveau client et ce qu'il te rapporte.",
            "Ta société est créée, et ses statuts sont à jour.",
            "Chaque associé a signé ce qui se passe s'il part.",
            "Tes comptes des douze derniers mois sont lisibles.",
            "Ta [data room](/fr/guides/data-room-startup) est rangée.",
          ],
        },
        "Il en manque trois ou plus ? Consacre les prochains mois à tes ventes. Commence par [trouver tes premiers clients](/fr/guides/trouver-ses-premiers-clients).",
      ],
    },
    {
      id: "combien",
      title: "Combien demander, et combien de parts tu donnes",
      blocks: [
        "Demande de quoi atteindre une preuve précise, avec quelques mois de marge. Puis calcule ce que tu gardes : l'argent levé, divisé par la valeur de ta société après l'investissement.",
        {
          table: {
            caption: "Ce que gardent les fondateurs, pour 60 millions F levés",
            head: ["Valeur de la société avant", "Valeur après", "Part de l'investisseur", "Part des fondateurs"],
            rows: [
              ["140 millions F", "200 millions F", "30 %", "70 %"],
              ["240 millions F", "300 millions F", "20 %", "80 %"],
              ["540 millions F", "600 millions F", "10 %", "90 %"],
            ],
            example: true,
          },
        },
        "Fais l'essai avec tes propres chiffres sur [la page startups](/fr/startups).",
      ],
    },
    {
      id: "label",
      title: "Le label startup numérique",
      blocks: [
        "La loi n° 2023-901 du 23 novembre 2023 a créé un label pour les startups numériques. L'annexe fiscale 2026 lui donne un vrai poids : pendant trois ans, l'entreprise labellisée au régime réel est exonérée d'impôt sur les bénéfices, si elle est installée hors de la zone franche VITIB, qui a ses propres règles.",
        {
          title: "Les quatre premières conditions",
          note: "Elles suffisent pour un pré-label d'un an, renouvelable une fois.",
          list: [
            "Une entreprise légalement constituée.",
            "Une société de droit ivoirien.",
            "Un capital détenu en majorité par des nationaux.",
            "Un produit, un modèle ou un procédé innovant.",
          ],
        },
        "Pour le label complet, il faut aussi un prototype ou une preuve testée sur le marché, un potentiel de croissance et d'emplois, et les compétences pour y arriver.",
        "Regarde bien la troisième condition avant de lever à l'étranger : si l'investisseur fait passer les nationaux sous la majorité, tu ne la remplis plus.",
      ],
    },
    {
      id: "etapes",
      title: "Les étapes d'une levée",
      blocks: [
        {
          ordered: true,
          list: [
            "**Préparer.** Présentation, prévisions, data room et liste de vingt investisseurs qui financent ta taille et ton secteur.",
            "**Contacter.** Un message court, si possible par quelqu'un qu'ils connaissent.",
            "**Présenter.** Trois à cinq minutes, puis des questions. Notre guide [préparer ton pitch](/fr/guides/pitch-investisseur) donne les vingt plus fréquentes.",
            "**Négocier.** L'investisseur envoie une lettre d'intention : montant, valeur, droits. Fais-la lire par un avocat.",
            "**Vérifier.** Il ouvre ta data room et appelle tes clients.",
            "**Signer.** Pacte d'associés, augmentation de capital, puis virement.",
          ],
        },
        "Compte plusieurs mois entre le premier message et le virement. Commence donc quand il te reste de la trésorerie, pas quand elle s'arrête.",
      ],
    },
    {
      id: "mefiance",
      title: "Les offres à fuir",
      blocks: [
        {
          list: [
            "On te demande de payer pour « débloquer » un investissement.",
            "On te promet une levée garantie.",
            "On prend un pourcentage de l'argent levé sans contrat ni agrément clair.",
            "On veut la majorité de ta société pour un petit montant.",
          ],
        },
        "Un vrai investisseur te pose des questions gênantes. Il ne te demande pas de frais de dossier par Mobile Money.",
      ],
    },
  ],
  questions: [
    {
      q: "Quel est le montant minimum pour lever des fonds en Côte d'Ivoire ?",
      a: "Les tickets publiés commencent à 10 millions F chez CDC-CI Capital et à 20 millions F chez Comoé Capital. En dessous, regarde les dispositifs de l'Agence Emploi Jeunes, un concours ou un proche qui investit.",
    },
    {
      q: "Peut-on lever des fonds avec une simple idée ?",
      a: "C'est rare. Un fonds veut des clients ou, au minimum, un prototype testé. Avec une idée seule, valide-la d'abord auprès de clients, puis vise un incubateur ou un studio.",
    },
    {
      q: "Faut-il une SAS pour lever des fonds ?",
      a: "Ce n'est pas obligatoire, mais la SAS du droit OHADA facilite l'entrée d'un investisseur, parce que ses statuts sont plus libres. Parles-en à un avocat ou à un notaire avant de changer de forme.",
    },
    {
      q: "Est-ce que le label startup est réservé au numérique ?",
      a: "Oui. La loi n° 2023-901 vise les startups numériques. Une marque ou une exploitation agricole peut être financée par un fonds, mais sans ce label.",
    },
    {
      q: "AFF trouve des investisseurs ?",
      a: "Non. AFF prépare les fondateurs : diagnostic, chiffres, data room, entraînement aux questions. Tu choisis ensuite à qui tu parles. Cette page informe, elle ne remplace pas un conseil financier ou juridique.",
    },
  ],
  sources: [
    { label: "KOACI, tickets de CDC-CI Capital entre 10 et 100 millions F (19 février 2026)", url: "https://www.koaci.com/article/2026/02/19/cote-divoire/societe/cote-divoire-soutien-a-lentrepreneuriat-jeune-le-gouvernement-et-cdc-ci-capital-mobilisent-plus-dun-milliard-fcfa-pour-booster-les-start-up-ivoiriennes_194514.html" },
    { label: "Investisseurs & Partenaires, fiche de Comoé Capital", url: "https://ietp.com/en/associed-fund/como%C3%A9-capital?page=1" },
    { label: "TechCabal, entretien avec MStudio (septembre 2025)", url: "https://techcabal.com/fr/2025/09/15/ask-an-investor-mstudio/" },
    { label: "KOACI, quinze projets financés à la Foire nationale de l'emploi (21 mai 2026)", url: "https://www.koaci.com/index.php/article/2026/05/21/cote-divoire/politique/cote-divoire-la-3e-edition-de-la-foire-nationale-de-lemploi-transforme-les-reves-des-jeunes-en-projets-finances_196828.html" },
    { label: "KOACI, part de la Côte d'Ivoire dans les levées africaines (11 novembre 2026)", url: "https://www.koaci.com/article/2026/11/11/cote-divoire/technologie/cote-divoire-letat-mobilise-investisseurs-et-entreprises-pour-faire-decoller-les-start-up-ivoiriennes-et-ameliorer-son-poids-dans-le-capital-risque-africain_202517.html" },
    { label: "Afrique-sur7, levée de Djamo", url: "https://www.afrique-sur7.fr/fintech-afrique-orange-money-2026" },
    { label: "Loi n° 2023-901 du 23 novembre 2023, texte officiel", url: "https://uvci.edu.ci/portail/externes/documents/textes_officiels/loi-2023-901-promotion-des-startups-numeriques1.pdf" },
    { label: "Loi n° 2023-901, conditions du label et du pré-label (articles 5 et 6)", url: "https://loidici.biz/2025/10/13/chapitre-3-conditions-dattribution-du-label-startup-numerique/lois-article-par-article/plus-de-textes-de-lois/74134/naty/" },
    { label: "Sika Finance, exonérations de l'annexe fiscale 2026 (14 janvier 2026)", url: "https://www.sikafinance.com/marches/cote-divoire-un-coup-de-pouce-fiscal-pour-accelerer-lessor-des-startups_59008" },
  ],
};
