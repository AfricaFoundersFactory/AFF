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
  textes à 13 px au minimum, 17,5 px pour la lecture ; prune `#452231` sur fonds très clairs, un seul accent fort
  (bordeaux `#86294C`), gingembre `#F5D084` en petites touches ; traits d'un pixel, pas d'ombre dure, pas de mots en
  capitales ; mouvements lents et courts, avec un bouton pour les arrêter.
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
- Coolify lit ce dépôt en accès public : le passer en privé sans changer la source Git arrête les déploiements.
- Pas de logo TikTok, Airbus, GIZ, Solana ou média redessiné : un lien vers la source suffit.
- Pas de tiret cadratin dans les textes affichés (`lib/no-em-dash.test.ts`).

## 3. À ne jamais mettre dans ce dépôt

- Les numéros de dépôt. Ils existent seulement dans les messages WhatsApp du propriétaire. Ce dépôt est
  public : un numéro écrit ici circulerait et servirait à de fausses demandes de paiement.
- Le numéro WhatsApp, les clés Resend, le secret Better Auth : variables Coolify uniquement.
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
| Connexion, pages légales, 404 dans le même design | `components/site/` |
| Anciennes adresses | `redirects` dans `next.config.ts` |

La page est en français seulement : `/en` y renvoie. `lib/sprint/page.test.ts` vérifie que la page
affiche les mêmes prix, dates et moyens de paiement que le serveur.

## 5. Mise en ligne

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
| `AFF_LEGAL_DETAILS` | facultatif : RCCM, NCC et adresse, imprimés sur le devis |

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
4. `pnpm test` : les écarts entre la page et le serveur font échouer `lib/sprint/page.test.ts`.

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
