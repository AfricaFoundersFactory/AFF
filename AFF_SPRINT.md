# Sprint AFF : inscription et paiement

Coaching en groupe, vendu sur la page d'accueil (`/fr`) : quatre semaines, dix projets au maximum, une promo
par mois, 50 000 F CFA par personne, en direct sur Google Meet.
Promo 01 : du lundi 1er au dimanche 28 février 2027, séances à 21 h GMT.

## 1. Le parcours

1. Le visiteur nomme son projet et répond à sept questions (AFF Score). Tout reste dans son navigateur.
2. Il donne prénom, nom, téléphone et e-mail. Resend lui envoie un code à six chiffres.
3. Il entre le code : l'adresse est vérifiée.
4. Il choisit Wave, Orange Money ou Moov Money et prend l'engagement du Sprint.
5. Le site crée son code unique (`AFF-01-XXXXXX`, valable 48 h). Au même moment :
   - le visiteur reçoit son devis par e-mail ;
   - le propriétaire reçoit l'inscription et la demande de paiement par e-mail ;
   - un bouton ouvre WhatsApp avec le message déjà écrit (code, nom, montant, moyen de paiement).
6. WhatsApp Business répond avec les numéros de dépôt. Le visiteur dépose l'argent et envoie la capture.
7. Le propriétaire vérifie que l'argent est arrivé, puis clique sur « Paiement reçu » dans `/fr/admin/sprint`.
8. Le visiteur reçoit la confirmation de sa place. La place est prise sur la page publique.

Une capture d'écran ne prouve rien : on confirme seulement quand l'argent est sur le compte.

## 2. Décisions du propriétaire, à respecter

- Le Sprint est le site (26 décembre 2026). L'ancien site public est retiré, ses adresses renvoient à l'accueil.
  Seuls restent le dashboard, l'admin, la connexion et les pages légales, dans le nouveau design.
- L'accueil reprend l'artefact validé au pixel près, prix compris. Toute modification visible se valide avec lui.
- Le site et les dashboards doivent être reposants pour les yeux (27 décembre 2026). Des visiteurs trouvaient l'ancienne
  police des titres agressive et difficile à lire. Règles : une seule police, Lexend, sans graisse au-dessus de 560 ;
  textes à 13 px au minimum, 17,5 px pour la lecture ; pas de mots en capitales ; mouvements lents et courts, avec un
  bouton pour les arrêter.
- Reposant ne veut pas dire terne (27 décembre 2026, après une première version trop pâle). Couleurs : prune `#3F1529`,
  bordeaux `#8C1747`, gingembre `#FBC95B`, menthe `#D3EFDD` et `#BDE9CE`, rose `#FADDE5`. Un bloc blanc posé sur un fond
  teinté porte toujours un filet de 2 px (`--cadre`), sinon il se dilue. Les bulles de messagerie sont vertes, le prix
  est un coupon perforé, les réalisations du coach sont sur un panneau prune.
- Une page pour les autres services et leurs prix viendra ensuite. L'accueil compare avec 275 000 F et cite une
  séance individuelle à 20 000 F : cette page devra dire la même chose. L'ancien catalogue de `lib/mentor/catalog.ts`
  n'est plus affiché et ne fait plus foi.
- Trois moyens de paiement seulement : Wave, Orange Money, Moov Money. Ni carte, ni MTN, ni agrégateur.
- Le paiement se fait en une fois, avant le départ. Pas d'acompte, pas de séance d'essai remboursée.
- Moins de six inscrits : la date est décalée et le remboursement est possible.
- Tout type de projet : SaaS, jeu, appli, marque, service. Ne jamais écrire « ton appli » pour tout le monde.
- Pas de pitch public, pas de jury. Tout se passe sur Google Meet, avec le groupe.
- Les projets sont confidentiels. Aucun nom de projet inscrit n'apparaît sur le site sans accord écrit.
- Ton ferme et simple, tutoiement. On ne supplie pas, on n'invente ni témoignage, ni chiffre, ni urgence.
- À côté de la photo du coach : ni drone, ni nom de projet. L'animation montre une question et sa réponse.
- Les personnages dessinés sont toujours mélangés, dans chaque scène et chaque rôle.
- AFF est un produit de Wakama Edge Ventures Inc., la holding américaine du propriétaire (27 décembre 2026). C'est elle qui
  vend, qui émet le devis et qui répond des données personnelles, pas CI Drone. Son identité vient de son certificat
  d'immatriculation : elle est dans `lib/site/company.ts`, et nulle part ailleurs.
- Les pages `/fr/privacy`, `/fr/terms` et `/fr/cookies` sont écrites dans `lib/site/legal.ts`, en français seulement. Chaque
  ligne doit rester vraie : un nouveau champ, cookie, prestataire ou une nouvelle durée s'y ajoute avant la mise en ligne.
- ISO : le propriétaire a confirmé le 27 décembre 2026 avoir ses certificats ISO/IEC 27001 et 42001 à son nom. La société,
  elle, met en place ISO/IEC 27001 depuis février 2026 : ne pas écrire qu'elle est certifiée.
- Téléphone et tablette (28 décembre 2026) : la barre reste en haut avec un bouton « Menu ». Même code dans `public/sprint/`
  et `components/site/` (`MobileMenu.tsx`, `site.css`) : un lien ajouté d'un côté s'ajoute de l'autre.
- Mesure des visites (28 décembre 2026) : Google Analytics, seulement après l'accord du visiteur (`lib/site/measure.ts`, servi
  à `/mesure.js`). Jamais de nom, d'e-mail, de projet ni de code : les clics WhatsApp et e-mail sont cachés à Google. Les pages
  de compte et les espaces ne sont pas mesurés. Tout changement ici se reporte dans `/fr/cookies` et `/fr/privacy`.
- Deux guides pour les startups, `lever-des-fonds` et `data-room-startup` : montants sourcés, à relire deux fois par an.
- Page startups `/fr/startups` (28 décembre 2026) : à part, pour ne pas charger l'accueil, qui n'a qu'un lien au menu, un au
  pied de page et une phrase sous les prix. Textes et prix dans `lib/site/startups.ts`. Elle ne vend que ce qui existe :
  l'espace startup en ligne (liens suivis, voix, accès d'équipe) s'y ajoute quand il est codé. Les demandes arrivent par
  e-mail et dans `/admin/sprint`.
- Pas de numéro de téléphone sur le site pour le moment (27 décembre 2026).
- Coolify lit ce dépôt en accès public : le passer en privé sans changer la source Git arrête les déploiements.
- Présentation du coach (27 décembre 2026) : ne plus jamais parler du « 1er drone made in Côte d'Ivoire ». On met en
  avant CI Drone, N°1 du drone en Côte d'Ivoire, son chiffre d'affaires de première année, Airbus et la GIZ, le PNUD, le
  ministère, la Solana Foundation, l'AARDA, Africa Drone Valley et les deux certifications ISO. L'accueil et la page du
  coach disent la même chose : `lib/site/site.test.ts` les compare et refuse le retour de l'ancienne phrase.
- Airbus l'a accéléré pendant six mois, entre Nairobi, Berlin, Francfort, Toulouse et Paris : ne pas écrire qu'il a
  « travaillé avec » Airbus. Avec le PNUD et la Solana Foundation, parler de collaboration sur des projets d'envergure.
- Les logos d'Airbus, de la GIZ, de la Solana Foundation, du PNUD et du ministère viennent des fichiers donnés par le
  propriétaire le 27 décembre 2026, sans rien redessiner ni déformer. Celui de la GIZ sort d'une image de mauvaise
  qualité : le remplacer dès qu'un fichier officiel arrive. Ces marques peuvent demander une autorisation écrite. Le PNUD
  en demande une à ses fournisseurs, pour son nom comme pour son logo. Le propriétaire gère ces accords lui-même et a
  confirmé le 27 décembre 2026 que c'est en ordre. Pas de logo TikTok ni de média.
- Photos du coach : seulement celles qu'il a données, recadrées, jamais retouchées. Ne pas nommer les autres personnes.
- Pas de tiret cadratin dans les textes affichés (`lib/no-em-dash.test.ts`).

## 3. À ne jamais mettre dans ce dépôt

- Les numéros de dépôt. Ils existent seulement dans les messages WhatsApp du propriétaire. Ce dépôt est
  public : un numéro écrit ici circulerait et servirait à de fausses demandes de paiement.
- Le numéro WhatsApp, les clés Resend, le secret Better Auth : variables Coolify uniquement.
- Le numéro fiscal de la société, ses codes d'accès et l'adresse personnelle des dirigeants.
- Les données des inscrits, même pour un test. Utiliser `Awa Koné` et `example.com`.

## 4. Où sont les choses

| Quoi | Où |
|---|---|
| Page publique (HTML, CSS et JavaScript servis tels quels) | `public/sprint/`, adresse définie dans `next.config.ts` |
| Dates, prix, places, durée du code | `lib/sprint/config.ts` |
| Règles d'inscription et de paiement | `lib/sprint/service.ts` |
| Contrôle des coordonnées, codes, message WhatsApp | `lib/sprint/contact.ts`, `codes.ts`, `whatsapp.ts` |
| Base de données (et mémoire en développement) | `lib/sprint/store.ts`, table `sprint_registration` |
| API de la page | `app/api/sprint/` |
| E-mails : code, devis, place confirmée | `lib/email/sprint-templates.ts` |
| Page du propriétaire | `app/[locale]/admin/sprint/`, `lib/actions/sprint-admin.ts` |
| Connexion, pages légales, 404, guides dans le même design | `components/site/` |
| Guides, page du coach, comparaison des programmes (textes) | `lib/site/` |
| Page startups, son formulaire et son API | `lib/site/startups.ts`, `lib/startups/request.ts`, `app/api/startups/` |
| Société, données personnelles, conditions, cookies | `lib/site/company.ts`, `lib/site/legal.ts` |
| Données lues par les moteurs et les assistants IA | `lib/site/structured-data.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/` |
| Anciennes adresses | `redirects` dans `next.config.ts` |

La page est en français seulement : `/en` y renvoie. `lib/sprint/page.test.ts` vérifie que la page
affiche les mêmes prix, dates et moyens de paiement que le serveur.

## 5. Mise en ligne

Après chaque changement dans `public/sprint/`, du prix ou des dates : `pnpm site:home`. La commande réécrit les données
structurées de l'accueil et la marque de version de ses fichiers. `lib/site/site.test.ts` échoue si on l'oublie.

Cette branche remplace tout l'ancien site public. L'ancienne version reste sur `feat/aff-r03-commercial-redesign`
et `feat/aff-r04-public-preprod` : ne pas les supprimer, elles servent de retour arrière.

1. Sauvegarder la base (voir `AFF_R03_DB_OPERATIONS.md`).
2. Variables dans Coolify :

| Variable | Rôle |
|---|---|
| `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL` | déjà nécessaires au site ; le secret signe aussi les codes e-mail. `NEXT_PUBLIC_SITE_URL` doit aussi être disponible au build, car le sitemap est écrit à ce moment |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | sans elles, l'inscription s'arrête à l'étape e-mail et le dit |
| `AFF_ADMIN_NOTIFICATION_EMAIL` | boîte qui reçoit les demandes de paiement |
| `AFF_WHATSAPP_NUMBER` | numéro WhatsApp Business, chiffres seulement, indicatif compris, sans `00` |
| `AFF_GA_ID` | facultatif : identifiant de mesure Google Analytics, `G-` suivi de lettres et de chiffres. Il est public. Vide : ni bandeau, ni mesure |
| `AFF_LEGAL_PHONE` | facultatif, à laisser vide pour le moment : téléphone affiché dans les conditions et sur la page des données personnelles (loi n° 2013-546, article 5). Lu au build |

3. `pnpm run db:migrate` applique `0002_sprint_registration` : une table en plus, rien de modifié.
4. `pnpm admin:create` si le compte super admin n'existe pas encore.
5. Ouvrir `/fr/admin/sprint` : la page liste les réglages qui manquent.
6. Faire une vraie inscription de bout en bout avec sa propre adresse, puis l'annuler.

## 6. WhatsApp Business

Dans l'application : Outils, Message d'accueil. Un seul message, avec tous les numéros, parce que
l'application envoie le même texte à tout le monde. Rester sous 500 caractères : c'est la limite d'une
réponse rapide.

```
Bonjour et bienvenue chez Africa Founders Factory.
Tu as un code AFF-01 ?
1. Dépose 50 000 F CFA :
Wave ou Orange Money : [NUMÉRO 1]
Moov Money : [NUMÉRO 2]
Nom affiché : [NOM DU TITULAIRE]
2. Envoie ici la capture avec ton code.
Ta place est confirmée par e-mail dès que le dépôt est reçu.
```

L'accueil part au premier message, ou après 14 jours sans échange, et le téléphone doit être connecté.
Pour les autres cas, garder le même texte en réponse rapide (`/depot`). Le message du visiteur demande « Quel est le numéro de dépôt ? »,
il reste donc clair même sans réponse automatique.

## 7. Tester

```bash
pnpm exec tsc --noEmit && pnpm lint && pnpm test && pnpm build
```

Parcours complet, avec une base PostgreSQL de test et un numéro fictif. Dans une session cloud, PostgreSQL
est déjà installé : `service postgresql start`.

```bash
export DATABASE_URL=postgresql://.../aff_test BETTER_AUTH_SECRET=test BETTER_AUTH_URL=http://localhost:3000
export NEXT_PUBLIC_SITE_URL=http://localhost:3000 AFF_WHATSAPP_NUMBER=2250700000000
pnpm db:migrate && pnpm dev
# puis, dans un autre terminal
E2E_BASE_URL=http://localhost:3000 pnpm exec playwright test e2e/sprint.spec.ts
```

En développement, l'API renvoie le code e-mail (`debugCode`) pour que le test puisse continuer.
En production, elle ne le renvoie jamais.

## 8. Ouvrir la promo suivante

1. Changer `SPRINT_COHORT` dans `lib/sprint/config.ts` (code `02`, dates, prochain départ).
2. Changer les dates et le nom de la promo dans `public/sprint/index.html` et `public/sprint/app.js`.
3. Changer `AFF-01` en `AFF-02` dans le message d'accueil WhatsApp.
4. `pnpm site:home`, puis changer `HOME_UPDATED` dans `lib/site/structured-data.ts`.
5. Relire `lib/site/programmes.ts` : les dates et les prix des autres programmes changent chaque année.
6. `pnpm test` : les écarts entre la page et le serveur font échouer `lib/sprint/page.test.ts`.

Les inscriptions des promos passées restent en base.

## 9. La suite : adapter le dashboard existant

Le dashboard founder (`app/[locale]/dashboard/`) est gardé tel quel : c'est lui qui devient l'espace des
participants. On l'adapte, on ne le refait pas.

**Le premier problème à régler.** Les comptes, les rôles, les paiements et les réservations sont en base.
Mais tâches, roadmap, pitch, finances, data room, messages, communauté et readiness gardent leurs données
en mémoire (`new Map` dans `lib/services/*`) : elles disparaissent à chaque redémarrage. Et
`lib/services/workspace.ts` sert un espace de démonstration, pas celui de la personne connectée.
Aucun participant ne doit y écrire tant que ce n'est pas corrigé.

Ordre proposé, avant le 1er février 2027 :

1. **Compte du participant.** Paiement confirmé : créer le compte avec l'e-mail déjà vérifié, créer sa
   `startup` à partir du nom du projet, donner l'accès par `entitlement`, envoyer le lien de connexion.
2. **Vrai espace.** `workspace.ts` lit `startup_membership`. Tâches, readiness et pitch passent en base.
3. **Accueil du Sprint.** Semaine en cours, prochaine séance avec lien Google Meet, une seule chose à faire,
   preuve à déposer. Le reste du menu est masqué pour les participants.
4. **Semaines et modules.** Semaine 1 client : readiness et tâches. Semaine 2 prix : financials.
   Semaine 3 vente : tâches et preuves. Semaine 4 pitch : pitch, practice et qna.
5. **Vue du coach.** Dans `/admin/sprint` : avancement des dix, preuves à lire, présences.
6. **Confidentialité.** Engagement signé en ligne avant la première séance. Un participant ne voit jamais
   l'espace d'un autre, sauf ce que celui-ci choisit de présenter.

7. **Compte super admin.** Il valide maintenant des paiements : traiter en premier le point P0 de
   `AFF_PRODUCTION_DEPLOY.md`, section 8.

Ensuite : relances automatiques (code expiré, séance dans une heure, preuve manquante) avec n8n et l'IA.

## 10. Être trouvé sur Google et dans les assistants IA

Le but : apparaître en Côte d'Ivoire et en Afrique de l'Ouest quand quelqu'un cherche un coach, un accompagnement ou une
méthode pour lancer son projet. Il n'y a pas de recette spéciale pour les assistants : ils citent des pages indexées,
claires, avec des faits vérifiables.

- **Peu de pages, complètes.** Une page par vraie question. Pas de page par ville ou par pays : c'est du contenu de
  masse, sanctionné par Google. Un nouveau guide s'ajoute dans `lib/site/guides/`.
- **La réponse d'abord.** Chaque page commence par « En bref ». Les exemples chiffrés portent la mention « Exemple inventé ».
- **Des sources.** Tout ce qui concerne une autre organisation vient de son site ou de la presse, avec le lien et la date.
- **Un nom à ne pas confondre.** Founders Factory Africa, devenu 54 Collective, est un investisseur sans lien avec AFF.
  La page du coach et les données structurées le disent. Écrire « Africa Founders Factory (AFF) » en entier au moins une
  fois par page.
- **Rien d'inventé.** Ni avis, ni note, ni nombre d'élèves dans les données structurées. Elles répètent la page, rien de plus.
- **Français seulement.** `/en` renvoie vers `/fr` et aucune page n'annonce de version anglaise.

À faire hors du dépôt, une seule fois : déclarer le site et `sitemap.xml` dans Google Search Console et Bing Webmaster
Tools ; vérifier que Cloudflare ne bloque pas les robots des assistants IA ; ajouter un lien vers le site depuis
marouanejebbar.com, wakamaedgeventures.com, wakama.farm, LinkedIn et TikTok.
