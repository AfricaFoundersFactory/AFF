import { EMAIL_CODE, formatXof, SPRINT_COHORT, VOUCHER_TTL_HOURS } from "@/lib/sprint/config";
import { COMPANY, COMPANY_ADDRESS, legalPhone } from "./company";
import { STARTUP_OFFERS } from "./startups";
import type { Block, Section, Source } from "./types";

/**
 * Personal data, terms and cookies. French only, like every long public page:
 * next.config.ts sends /en/privacy, /en/terms and /en/cookies to these.
 *
 * Every line must be true of the code that is deployed. When a form, a cookie,
 * a provider or a retention period changes, change this file and LEGAL_UPDATED.
 * Article numbers come from the text of loi n° 2013-450.
 */
export const LEGAL_UPDATED = "2026-12-28";

export type LegalPage = {
  slug: "privacy" | "terms" | "cookies";
  /** Short label for links between the three pages. */
  label: string;
  heading: string;
  seoTitle: string;
  description: string;
  lead: string;
  summary: string;
  sections: Section[];
  sources?: Source[];
};

export const legalPath = (page: Pick<LegalPage, "slug">) => `/fr/${page.slug}`;

const CONTACT = "[contact@africafoundersfactory.com](mailto:contact@africafoundersfactory.com)";
const price = (xof: number) => formatXof(xof).replaceAll("\u00a0", " ");
const PRICE = price(SPRINT_COHORT.priceXof);

/** Identity of the company: same block on the data page and in the terms. */
function identity(): Block {
  const phone = legalPhone();
  return {
    title: COMPANY.name,
    list: [
      "**Forme** : société par actions (corporation) de l'État du Wyoming, aux États-Unis, créée le 11 mars 2025",
      `**Numéro** : ${COMPANY.number}, registre du Wyoming Secretary of State`,
      `**Siège** : ${COMPANY_ADDRESS}`,
      "**Président** : Marouane Jebbar, à Abidjan",
      `**Contact** : ${CONTACT}`,
      ...(phone ? [`**Téléphone** : ${phone}`] : []),
    ],
  };
}

export const PRIVACY: LegalPage = {
  slug: "privacy",
  label: "Données personnelles",
  heading: "Confidentialité et données personnelles",
  seoTitle: "Confidentialité et données personnelles",
  description:
    "Ce qu'AFF sait de toi, pourquoi, pendant combien de temps, qui le voit, et comment lire, corriger ou effacer tes données personnelles.",
  lead: "Ce que nous savons de toi, pourquoi, pendant combien de temps, et comment tout faire effacer.",
  summary:
    "AFF est un produit de Wakama Edge Ventures Inc. Nous demandons seulement ce qu'il faut pour gérer ton inscription et t'accompagner. Nous ne vendons aucune donnée et nous n'affichons aucune publicité. Ton projet n'est jamais montré sans ton accord écrit. Pour lire, corriger ou effacer tes données, écris à contact@africafoundersfactory.com.",
  sections: [
    {
      id: "responsable",
      title: "Qui est responsable de tes données",
      blocks: [
        `Africa Founders Factory (AFF) est un produit de ${COMPANY.name}, la holding présidée par Marouane Jebbar. Cette société décide comment tes données sont utilisées, et elle en répond.`,
        identity(),
        "Le Sprint s'adresse d'abord à la Côte d'Ivoire et à l'Afrique de l'Ouest. La loi ivoirienne n° 2013-450 du 19 juin 2013 sur la protection des données à caractère personnel s'applique donc ici. Les articles cités plus bas viennent de cette loi.",
      ],
    },
    {
      id: "donnees",
      title: "Ce que nous collectons, et pourquoi",
      blocks: [
        {
          table: {
            caption: "Tes données, leur usage et leur durée",
            head: ["Données", "Pourquoi", "Durée"],
            rows: [
              [
                "**AFF Score** : nom du projet et sept réponses",
                "Calculer ton score",
                "Dans ton navigateur seulement, jusqu'à ton inscription",
              ],
              [
                "**Inscription** : prénom, nom, pays, téléphone, e-mail, projet et réponses au score",
                "Vérifier ton e-mail, préparer ton devis, te joindre, former le groupe",
                "24 mois après notre dernier échange",
              ],
              [
                "**Paiement** : moyen choisi, code de paiement, montant, capture du dépôt",
                "Confirmer ta place et tenir notre comptabilité",
                "10 ans, comme toute pièce comptable",
              ],
              [
                "**Demande startup** : nom, e-mail, ta startup en une phrase, nombre de clients, WhatsApp si tu le donnes",
                "Te répondre et préparer un devis",
                "24 mois après notre dernier échange",
              ],
              ["**Messages** : e-mails et WhatsApp", "Te répondre", "24 mois après notre dernier échange"],
              [
                "**Séances** : ton nom, ta voix et ton image sur Google Meet",
                "Travailler en direct avec toi",
                "Le temps de la séance",
              ],
              [
                "**Engagement de confidentialité** signé",
                "Protéger les projets de ton groupe",
                "Tant que l'engagement s'applique",
              ],
              [
                "**Espace en ligne** : nom, e-mail, mot de passe, informations sur ton projet",
                "T'ouvrir ton espace et suivre tes progrès",
                "36 mois après ta dernière activité",
              ],
              [
                "**Connexions** : adresse IP, navigateur et date, quand tu ouvres ton espace",
                "Protéger ton compte",
                "Aussi longtemps que ton compte",
              ],
              [
                "**Visites**, si tu acceptes : pages vues, provenance, ville approximative, type d'appareil",
                "Savoir quelles pages servent",
                "14 mois au maximum",
              ],
            ],
          },
        },
        "Dans le formulaire d'inscription, tout est nécessaire : sans ces informations, nous ne pouvons ni te réserver une place, ni te joindre. Tu peux refuser de les donner. Le score et les guides restent ouverts, sans compte.",
        "Nous ne te demandons jamais ton code secret Mobile Money.",
      ],
    },
    {
      id: "base",
      title: "Ce qui nous y autorise",
      blocks: [
        {
          list: [
            "**Ton inscription.** Tes données servent à préparer, puis à tenir le contrat que tu nous demandes (article 14).",
            "**La loi.** Elle nous impose de garder les pièces comptables et de sécuriser les données (article 41).",
            "**Ton accord.** Ta photo, ton témoignage ou le nom de ton projet ne sont publiés qu'avec ton accord écrit. La mesure des visites attend aussi ton oui. Tu peux retirer ton accord quand tu veux.",
          ],
        },
        "Tu ne reçois aucune publicité sans l'avoir acceptée avant (article 22). Et aucune machine ne décide à ta place : ton AFF Score est un repère, il ne ferme aucune porte (article 25).",
      ],
    },
    {
      id: "projet",
      title: "Ton projet reste confidentiel",
      blocks: [
        {
          list: [
            "Avant la première séance, Marouane et tous les participants signent le même engagement de confidentialité.",
            "Ton groupe voit le nom de ton projet, ce que tu fais, pour qui, et ton avancement. Tes clients, tes chiffres et tes preuves restent entre Marouane et toi, sauf si tu choisis de les présenter.",
            "Les séances sont sur invitation, sur Google Meet. Aucun extrait ne sort sur les réseaux. Si une séance doit être enregistrée, tu es prévenu avant.",
            "Rien n'est montré, cité ou publié sans ton accord écrit, même après le Sprint.",
          ],
        },
        "Tes propres clients comptent aussi. Dans tes preuves, écris leur prénom, jamais leur nom complet ni leur numéro.",
      ],
    },
    {
      id: "destinataires",
      title: "Qui reçoit tes données",
      blocks: [
        "Marouane Jebbar, ton coach, et les personnes d'AFF qui suivent ton inscription. Dans le programme Startup, aussi les coachs et experts que tu as acceptés. Nous ne vendons, ne louons et n'échangeons aucune donnée.",
        "Pour faire fonctionner le service, nous passons par des prestataires. Chacun reçoit seulement ce dont il a besoin.",
        {
          table: {
            caption: "Nos prestataires",
            head: ["Prestataire", "Ce qu'il fait", "Siège"],
            rows: [
              ["**Contabo** (Contabo GmbH)", "Héberge le site et la base de données", "Allemagne"],
              ["**Resend** (Plus Five Five, Inc.)", "Envoie nos e-mails : code, devis, confirmation", "États-Unis"],
              ["**Cloudflare** (Cloudflare, Inc.)", "Gère le nom de domaine et protège le site", "États-Unis"],
              ["**WhatsApp** (groupe Meta)", "Transporte nos messages, si tu choisis WhatsApp", "États-Unis"],
              ["**Google Meet** (Google LLC)", "Accueille les séances en direct", "États-Unis"],
              ["**Google Analytics** (Google LLC)", "Compte les visites, seulement si tu acceptes", "États-Unis"],
              ["**Wave, Orange Money, Moov Money**", "Transporte ton paiement, selon ses propres règles", "Selon ton pays"],
            ],
          },
        },
        "Une autorité peut aussi demander des données, quand la loi l'y autorise.",
      ],
    },
    {
      id: "transferts",
      title: "Tes données hors de Côte d'Ivoire",
      blocks: [
        "Notre société et la plupart de nos prestataires sont aux États-Unis, et notre hébergeur est allemand. Tes données sortent donc de Côte d'Ivoire et de l'espace CEDEAO.",
        "La loi ivoirienne encadre ces transferts (articles 7 et 26), sous le contrôle de l'ARTCI, l'autorité de protection des données. Nous envoyons le minimum à chaque prestataire, par des connexions chiffrées.",
      ],
    },
    {
      id: "securite",
      title: "Comment nous les protégeons",
      blocks: [
        {
          list: [
            "Les échanges entre ton navigateur et le site sont chiffrés (HTTPS).",
            "Les mots de passe et les codes reçus par e-mail sont transformés avant d'être enregistrés : personne ne peut les relire, nous non plus.",
            "Chaque personne voit seulement ce que son rôle permet. Les actions sensibles des administrateurs laissent une trace.",
            "Contre les envois abusifs du formulaire, nous gardons en mémoire une empreinte de ton adresse IP, pas l'adresse elle-même.",
            `Depuis février 2026, ${COMPANY.name.replace(" Inc.", "")} met en place la norme de sécurité de l'information ISO/IEC 27001:2022 avec le cabinet Access Quality Consulting, en vue de sa certification.`,
          ],
        },
      ],
    },
    {
      id: "droits",
      title: "Tes droits",
      blocks: [
        {
          list: [
            "**Savoir** : demander quelles données nous avons sur toi et en recevoir une copie (article 29).",
            "**Corriger** : faire modifier ce qui est faux, incomplet ou dépassé (article 31).",
            "**Effacer** : faire supprimer tes données (article 33), sauf celles que la loi nous oblige à garder (article 35).",
            "**T'opposer** : refuser un usage pour un motif légitime, et toute publicité, sans frais (article 30).",
            "**Récupérer** : recevoir tes données dans un format réutilisable ailleurs (article 38).",
          ],
        },
        {
          title: "Pour exercer un droit",
          note: `Écris à ${CONTACT} depuis l'adresse de ton inscription et dis ce que tu veux. C'est gratuit. En cas de doute, nous te demandons de confirmer ton identité. Tu as une réponse sous 30 jours.`,
        },
        "Si notre réponse ne te convient pas, saisis l'autorité ivoirienne de protection des données, l'ARTCI : [autoritedeprotection.ci](https://www.autoritedeprotection.ci/), [infos-apdp@artci.ci](mailto:infos-apdp@artci.ci).",
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      blocks: [
        "Aucun cookie publicitaire. La mesure des visites ne démarre que si tu l'acceptes. La [page cookies](/fr/cookies) donne la liste complète, avec les durées, et te laisse changer d'avis.",
      ],
    },
    {
      id: "changements",
      title: "Quand cette page change",
      blocks: [
        "La date en haut indique la version que tu lis. Avant d'ajouter un service qui reçoit tes données, nous mettons cette page à jour.",
      ],
    },
  ],
  sources: [
    { label: "Loi n° 2013-450 et autres lois, site de l'Autorité de protection", url: "https://www.autoritedeprotection.ci/lois/" },
    {
      label: "Tes droits expliqués par l'Autorité de protection",
      url: "https://www.autoritedeprotection.ci/savez-vous-que-vous-avez-des-droits-sur-vos-donnees-personnelles/",
    },
  ],
};

export const TERMS: LegalPage = {
  slug: "terms",
  label: "Conditions générales",
  heading: "Conditions générales",
  seoTitle: "Conditions générales du site et du Sprint AFF",
  description:
    "Qui vend, ce que comprend le Sprint AFF, comment s'inscrire et payer, quand tu es remboursé, et quel droit s'applique.",
  lead: "Qui vend, ce que tu achètes, comment tu paies, et quand tu es remboursé.",
  summary: `Le Sprint AFF coûte ${PRICE}, payés en une fois par Wave, Orange Money ou Moov Money. Un e-mail confirme ta place quand le paiement est arrivé. En dessous de ${SPRINT_COHORT.minimum} inscrits, la date est décalée et tu peux être remboursé. Nous te devons un vrai travail, pas un résultat commercial. Le droit ivoirien s'applique.`,
  sections: [
    {
      id: "vendeur",
      title: "Qui est le vendeur",
      blocks: [
        `Le site africafoundersfactory.com et les offres Africa Founders Factory (AFF) sont exploités par ${COMPANY.name}`,
        identity(),
      ],
    },
    {
      id: "offres",
      title: "Ce que nous proposons",
      blocks: [
        {
          list: [
            "**L'AFF Score** : un questionnaire gratuit de sept questions.",
            `**Le Sprint AFF** : un coaching en groupe de ${SPRINT_COHORT.places} participants au maximum, sur quatre semaines, avec ${SPRINT_COHORT.sessions} séances en direct sur Google Meet. Prix : ${PRICE} par participant.`,
            "**La séance individuelle** : une heure en direct, sur demande. Prix : 20 000 F CFA.",
            `**Le diagnostic investisseur** : un rapport sur ta startup et une heure en direct. Prix : ${price(STARTUP_OFFERS.diagnostic.priceXof)}.`,
            `**Le programme Startup** : huit séances individuelles en huit semaines, avec Marouane Jebbar et des coachs spécialisés, et une séance avec un expert juridique. Prix : ${price(STARTUP_OFFERS.programme.priceXof)}. Le prix du diagnostic en est déduit si tu continues dans les 30 jours.`,
          ],
        },
        "Si tu as rendu tes quatre preuves, tu peux refaire une promo suivante sans payer.",
      ],
    },
    {
      id: "inscription",
      title: "Comment se fait l'inscription",
      blocks: [
        {
          ordered: true,
          list: [
            `Tu donnes tes coordonnées, puis tu confirmes ton e-mail avec un code valable ${EMAIL_CODE.ttlMinutes} minutes.`,
            `Tu choisis ton moyen de paiement. Tu reçois un devis et un code de paiement unique, valables ${VOUCHER_TTL_HOURS} heures.`,
            "Tu envoies ce code au numéro WhatsApp officiel d'AFF. Tu reçois le numéro de dépôt.",
            "Tu paies. Dès que l'argent est arrivé, un e-mail confirme ta place.",
          ],
        },
        `Envoyer le code ne réserve pas encore ta place : seul le paiement reçu la confirme, dans la limite de ${SPRINT_COHORT.places} places par promo. Une séance individuelle est confirmée par écrit, une fois la date fixée et le paiement reçu.`,
        "Pour ta startup, tu envoies une demande depuis la page [Startups](/fr/startups). Marouane te répond, puis tu reçois un devis avec le contenu et les dates. Rien n'est dû avant ton accord.",
      ],
    },
    {
      id: "prix",
      title: "Prix et paiement",
      blocks: [
        {
          list: [
            "Le prix affiché est le prix total. De notre côté, rien ne s'ajoute : ni taxe, ni frais de dossier.",
            "Le paiement se fait en une fois, par Wave, Orange Money ou Moov Money, au numéro donné par le WhatsApp officiel d'AFF. Vérifie ce numéro avant d'envoyer ton argent.",
            "Tu reçois une confirmation écrite de ton paiement.",
            "AFF ne te demande jamais le code secret de ton compte Mobile Money.",
          ],
        },
      ],
    },
    {
      id: "engagements",
      title: "Ce que tu t'engages à faire",
      blocks: [
        {
          list: [
            "Donner des informations vraies et préparer ce qui est demandé avant chaque séance.",
            "Pour le Sprint : travailler six heures par semaine et rendre une preuve chaque dimanche.",
            "Garder le secret sur les projets des autres.",
          ],
        },
        "Tu restes seul à décider de tes choix commerciaux, techniques et financiers.",
      ],
    },
    {
      id: "garanties",
      title: "Ce que nous ne promettons pas",
      blocks: [
        "Nous te devons des moyens, pas un résultat. Aucune offre ne garantit des clients, un chiffre d'affaires, une rencontre avec un investisseur, une levée de fonds, une valorisation ou une subvention.",
        "L'AFF Score est un repère pour t'évaluer. Ce n'est ni une expertise comptable, ni une valorisation, ni une note de solvabilité.",
        "Un coach ne remplace ni un avocat, ni un notaire, ni un expert-comptable, ni un commissaire aux comptes, ni un conseil fiscal.",
      ],
    },
    {
      id: "remboursement",
      title: "Report, absence et remboursement",
      blocks: [
        {
          list: [
            `**Moins de ${SPRINT_COHORT.minimum} inscrits** : la date de départ est décalée et tu peux demander le remboursement intégral.`,
            "**La promo a commencé** : l'inscription n'est plus remboursable.",
            "**Tu manques une séance** : tu retrouves le résumé et l'exercice.",
            "**Nous déplaçons une séance** : une nouvelle date est proposée au groupe.",
            "**Séance individuelle** : tu peux la reporter par écrit, au moins 24 heures avant. Une séance réalisée n'est pas remboursable.",
          ],
        },
        "Ces règles ne retirent aucun des droits que la loi te donne.",
      ],
    },
    {
      id: "propriete",
      title: "Propriété et confidentialité",
      blocks: [
        {
          list: [
            "Les textes, guides, méthodes, marques et logos du site appartiennent à leurs titulaires. Les copier pour les revendre ou les diffuser sans autorisation est interdit.",
            "Les documents de ton projet et les retours que tu reçois sont à toi. Tu les utilises librement pour ton activité.",
            "Avant la première séance, Marouane et les participants signent un engagement de confidentialité. Aucun projet n'est montré, cité ou publié sans l'accord écrit de son auteur.",
          ],
        },
        "Pour tes données personnelles, lis la page [Confidentialité et données personnelles](/fr/privacy).",
      ],
    },
    {
      id: "responsabilite",
      title: "Responsabilité",
      blocks: [
        "Nous faisons tout pour que le site reste accessible, sans pouvoir exclure une panne ou une maintenance.",
        "Dans les limites permises par la loi, notre responsabilité pour une offre payante ne dépasse pas le montant que tu as payé pour elle.",
      ],
    },
    {
      id: "droit",
      title: "Droit applicable et désaccord",
      blocks: [
        "Ces conditions suivent le droit ivoirien, en particulier la loi n° 2013-546 du 30 juillet 2013 sur les transactions électroniques.",
        `En cas de désaccord, écris d'abord à ${CONTACT} : nous cherchons une solution ensemble pendant 30 jours. Sans accord, les tribunaux compétents d'Abidjan décident.`,
      ],
    },
  ],
};

export const COOKIES: LegalPage = {
  slug: "cookies",
  label: "Cookies",
  heading: "Cookies et stockage du navigateur",
  seoTitle: "Cookies et stockage du navigateur",
  description:
    "La liste exacte des cookies d'Africa Founders Factory : à quoi ils servent, combien de temps ils restent et comment les effacer. Aucun n'est publicitaire.",
  lead: "La liste exacte, avec les durées. Aucun ne sert à la publicité.",
  summary:
    "Trois cookies techniques, déposés seulement quand ils servent : pour ton inscription, ta connexion et ta langue. Deux cookies de mesure des visites, déposés seulement si tu acceptes. Aucun cookie publicitaire. Tu changes d'avis quand tu veux, en bas de cette page.",
  sections: [
    {
      id: "liste",
      title: "Les cookies",
      blocks: [
        {
          table: {
            caption: "Trois cookies techniques",
            head: ["Nom", "À quoi il sert", "Durée"],
            rows: [
              ["aff_sprint", "Retrouver ton inscription au Sprint. Il arrive quand tu demandes ton code.", "60 jours"],
              [
                "__Secure-better-auth.session_token",
                "Te garder connecté à ton espace. Il arrive quand tu te connectes.",
                "7 jours, prolongés quand tu reviens",
              ],
              [
                "NEXT_LOCALE",
                "Retenir la langue du site, si elle diffère de celle de ton navigateur.",
                "Jusqu'à la fermeture du navigateur",
              ],
            ],
          },
        },
        "Ces cookies sont indispensables au service que tu demandes. Si une attaque vise le site, Cloudflare, qui le protège, peut ajouter un cookie de sécurité de courte durée.",
      ],
    },
    {
      id: "mesure",
      title: "La mesure des visites, avec ton accord",
      blocks: [
        "Nous voulons savoir quelles pages servent et d'où viennent les visiteurs. À ta première visite, un bandeau te demande si tu acceptes. Tant que tu n'as pas dit oui, rien n'est envoyé à Google.",
        {
          table: {
            caption: "Cookies de Google Analytics, seulement si tu acceptes",
            head: ["Nom", "À quoi il sert", "Durée"],
            rows: [
              ["_ga", "Distinguer un visiteur d'un autre, avec un numéro tiré au hasard", "13 mois"],
              ["_ga_ suivi d'un code", "Relier les pages d'une même visite", "13 mois"],
            ],
          },
        },
        {
          list: [
            "**Ce que Google reçoit** : les pages vues, le site qui t'a amené, ton pays et ta ville approximatifs, ton type d'appareil, et le fait que tu as terminé ton score ou envoyé une demande.",
            "**Ce que Google ne reçoit pas** : ton nom, ton e-mail, ton téléphone, le nom de ton projet, tes réponses, ton code de paiement. Les pages de connexion et les espaces en ligne ne sont pas mesurés.",
            "**Pas de publicité** : les fonctions publicitaires de Google sont coupées.",
          ],
        },
        "Si ton navigateur envoie le signal « Global Privacy Control », nous le lisons comme un refus et le bandeau ne s'affiche pas.",
      ],
    },
    {
      id: "stockage",
      title: "Le stockage de ton navigateur",
      blocks: [
        {
          table: {
            caption: "Trois informations gardées sur ton appareil",
            head: ["Nom", "À quoi elle sert", "Durée"],
            rows: [
              ["aff-sprint-1", "Garder le nom de ton projet et tes sept réponses", "Jusqu'à ce que tu l'effaces"],
              ["aff-animations", "Retenir que tu as arrêté les animations", "Jusqu'à ce que tu l'effaces"],
              ["aff-mesure", "Retenir ta réponse au bandeau, oui ou non", "6 mois, puis nous te redemandons"],
            ],
          },
        },
        "Ces informations restent sur ton appareil. Le nom de ton projet et tes réponses nous parviennent seulement si tu t'inscris.",
      ],
    },
    {
      id: "effacer",
      title: "Comment tout effacer",
      blocks: [
        "Ouvre les réglages de ton navigateur, cherche « Données de site » ou « Cookies », puis supprime celles d'africafoundersfactory.com.",
        "Tu seras déconnecté de ton espace, et une inscription commencée ne s'affichera plus sur cet appareil. Pour effacer aussi l'inscription, exerce [ton droit à l'effacement](/fr/privacy#droits).",
      ],
    },
    {
      id: "ailleurs",
      title: "Les autres sites",
      blocks: [
        "Un lien vers WhatsApp, un article de presse ou une organisation t'emmène sur un autre site, avec ses propres règles. Rien de ces sites ne se charge sur nos pages avant ton clic. Google Analytics est la seule exception, et seulement si tu acceptes.",
      ],
    },
  ],
};

export const LEGAL_PAGES: LegalPage[] = [PRIVACY, TERMS, COOKIES];
