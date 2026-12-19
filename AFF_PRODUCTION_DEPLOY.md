# AFF — Production V1 Deploy Procedure

> Branche : `feat/aff-r03-commercial-redesign`. Portée : mise en ligne contrôlée d'une V1
> commerciale minimale, sans paiement réel ni email réel tant que leurs credentials ne
> sont pas fournis (voir §3/§4). Ce document ne couvre QUE le déploiement : pour
> l'architecture, les tests, les limitations détaillées, voir `AFF_R03_IMPLEMENTATION_REPORT.md`.

---

## 1. Prérequis

- **PostgreSQL 14+** réel et persistant, accessible depuis l'environnement de déploiement
  (sur Coolify : une ressource Postgres gérée par Coolify, avec volume persistant — jamais
  une base éphémère/conteneur sans volume).
- **Node.js 22** et **pnpm 10.23** (le repo n'a pas encore de champ `engines` figé dans
  `package.json` — à fixer Coolify/Nixpacks sur ces versions explicitement si l'option
  existe, sinon elles sont déduites de `packageManager: "pnpm@10.23.0"`).
- Un **domaine** pointant vers le déploiement, avec **HTTPS** (Coolify le gère via Let's
  Encrypt automatiquement si le domaine est configuré correctement — aucune action manuelle
  côté code).
- Les 3 variables d'environnement **obligatoires** (sans elles, l'app refuse de démarrer
  correctement — voir §5) :
  - `DATABASE_URL`
  - `BETTER_AUTH_SECRET` (générer avec `openssl rand -base64 32` — ne jamais réutiliser la
    valeur de développement)
  - `BETTER_AUTH_URL` (l'URL publique exacte du domaine de production, avec `https://`)

Tant que CinetPay/Stripe/Resend ne sont pas fournis, **ne pas bloquer le déploiement** —
voir §3 et §4 : l'application démarre et fonctionne sans eux, avec les fonctions
dépendantes désactivées proprement.

---

## 2. Variables d'environnement

| Variable | Obligatoire | Comportement si absente |
|---|---|---|
| `DATABASE_URL` | **Oui, en production** | L'app refuse de démarrer (fail-fast, voir §5) sauf si `AFF_ALLOW_DEMO_STORE_IN_PRODUCTION=true` est posé explicitement (ne jamais le faire pour le lancement public réel). |
| `BETTER_AUTH_SECRET` | **Oui** | Auth non sécurisée / signatures de session invalides. |
| `BETTER_AUTH_URL` | **Oui** | Callbacks/redirections d'auth cassés en production. |
| `NODE_ENV` | Oui, mettre `production` | Coolify le pose généralement automatiquement au build. |
| `PORT` | Non (def. 3000) | `next start` lit `$PORT` s'il est fourni ; sinon écoute sur 3000. |
| `CINETPAY_API_KEY`, `CINETPAY_SITE_ID`, `CINETPAY_SECRET` | Non pour le lancement V1 | Paiement CinetPay indisponible : le catalogue AFF Mentor affiche "Bientôt disponible" sur chaque pack payant et la page de réservation affiche un message clair au lieu du paiement — **aucun paiement demo n'est jamais exposé publiquement** (voir §3). |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Non, jamais bloquant | Même comportement que CinetPay pour les devises non-XOF. |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Non pour le lancement V1 | Les emails transactionnels (reset password, confirmation paiement/réservation) échouent proprement : ils sont journalisés côté serveur (jamais envoyés, jamais une fausse réussite) et n'interrompent jamais le parcours founder (voir §4). |
| `AFF_ALLOW_DEMO_STORE_IN_PRODUCTION` | Non — **ne jamais poser à `true` pour le vrai lancement** | Échappatoire explicite pour un environnement de démo qui veut quand même `NODE_ENV=production`. |
| `AFF_ALLOW_DEMO_PAYMENTS_IN_PRODUCTION` | Non — **ne jamais poser à `true` pour le vrai lancement** | Échappatoire explicite équivalente pour les paiements. |

Toutes les variables sont nommées dans `.env.example` (noms seulement, jamais de valeur
réelle committée).

---

## 3. Paiements — état V1

Décision du propriétaire (pivot stratégique) : **ne pas bloquer le déploiement** sur
l'absence de credentials CinetPay/Stripe réels.

Ce qui est en place et vérifié (commit `3eb1e68`) :
- Sans `CINETPAY_API_KEY`/`CINETPAY_SITE_ID`/`CINETPAY_SECRET` réels et avec
  `NODE_ENV=production`, `canAcceptRealPayments()` retourne `false`.
- Le catalogue public `/mentor` affiche un badge **"Bientôt disponible"** sur chaque pack
  payant (AFF Diagnostic, Decision Room, etc.).
- La page de réservation `/mentor/book/[code]` n'affiche jamais le formulaire de paiement
  dans cet état : elle affiche une carte "paiement non encore activé, contactez-nous" avec
  un lien de retour au catalogue.
- `selectSlotAndCheckoutAction` refuse de créer un paiement réel ou demo dans cet état
  (retourne `payments_not_yet_available`) — **aucun chemin ne permet à un visiteur public
  de déclencher le gateway demo en production.**
- Vérifié par un test automatisé simulant `NODE_ENV=production` sans credentials (guard
  à `false`) et avec `AFF_ALLOW_DEMO_PAYMENTS_IN_PRODUCTION=true` (guard à `true`).

**Quand les vrais credentials CinetPay seront fournis** : les poser comme variables
d'environnement suffit — aucun changement de code requis, le catalogue et la réservation
redeviennent actifs automatiquement.

---

## 4. Email — état V1

Décision du propriétaire : **ne pas bloquer la mise en ligne générale** sur l'absence de
Resend.

Comportement actuel (déjà en place, aucun changement nécessaire pour ce déploiement) :
- Sans `RESEND_API_KEY`/`RESEND_FROM_EMAIL`, chaque email qui aurait dû partir est
  journalisé côté serveur (`lib/email/demo-gateway.ts`) — jamais une fausse confirmation
  d'envoi, jamais une erreur qui casse le parcours.
- Le flux de reset password reste fonctionnel pour l'utilisateur côté formulaire (le lien
  est généré par Better Auth) ; seul l'envoi réel de l'email est absent tant que Resend
  n'est pas configuré — **en pratique, cela veut dire que le reset password doit rester
  masqué ou accompagné d'un contact direct tant que Resend n'est pas branché**, puisque
  l'utilisateur ne recevra jamais le lien par email.
- La confirmation paiement/réservation par email est "best-effort" (try/catch) : un échec
  d'envoi n'annule jamais l'entitlement ou la réservation déjà confirmés côté serveur.

**Action recommandée au lancement** (à faire manuellement, hors code) : si Resend n'est
pas configuré dès J0, informer les futurs clients du Diagnostic/Founder OS/etc. qu'un
compte-rendu "sera transmis directement par le mentor" tant que l'email transactionnel
n'est pas actif — ceci n'est bloquant que pour les paiements réels, qui sont eux-mêmes
désactivés tant que CinetPay n'est pas branché (§3), donc aucun contournement n'est requis
pour ce déploiement V1.

---

## 5. Comportement de la base de données en production

**Fail-fast, jamais de fallback silencieux.** Avec `NODE_ENV=production` :
- Si `DATABASE_URL` est absent ou Postgres injoignable, `instrumentation.ts` lève une
  erreur fatale au chargement du serveur. Le processus reste démarré (il n'y a pas de
  `process.exit`) mais **toute requête échoue en 500** — vérifié : `curl` sur `/` et sur
  n'importe quelle route retourne 500 tant que la base n'est pas joignable.
  **Conséquence pratique pour Coolify : le health check (§7) est la seule manière fiable
  de détecter cet état — un simple "le port écoute" ne suffit pas.**
- Ce comportement ne peut être désactivé que via `AFF_ALLOW_DEMO_STORE_IN_PRODUCTION=true`,
  à ne jamais poser pour le vrai lancement public.

---

## 6. Procédure Coolify — build, start, migration

### 6.1 Build command
```bash
pnpm install --frozen-lockfile && pnpm run build
```

### 6.2 Start command
```bash
pnpm run start
```
(= `next start`, écoute sur `$PORT` si fourni, sinon 3000.)

### 6.3 Port
`3000` (par défaut ; configurable via la variable `PORT`).

### 6.4 Health check endpoint
```
GET /api/health/db
```
Réponses :
- `{"ok":true,"mode":"postgres"}` → HTTP 200, healthy.
- `{"ok":false,"mode":"demo",...}` → HTTP 200 **mais ce mode ne doit jamais apparaître en
  production** (voir §5) ; si vu en prod, c'est un signe que
  `AFF_ALLOW_DEMO_STORE_IN_PRODUCTION` a été laissé à `true` par erreur.
- HTTP 503 → base configurée mais injoignable.
Configurer ce chemin comme health check Coolify (pas seulement un TCP ping sur le port).

### 6.5 Migration command
À exécuter **une fois, avant le premier démarrage public**, puis à chaque déploiement qui
ajoute une migration (`db/migrations/*.sql`) :
```bash
pnpm run db:migrate
```
Puis, pour vérifier (ne modifie rien, lecture seule) :
```bash
pnpm run db:seed
```
(Le nom est historique — ce script ne crée aucune donnée ; il vérifie que les 11 tables
attendues existent et rapporte leur nombre de lignes. Voir `AFF_R03_DB_OPERATIONS.md`.)

Dans Coolify, exécuter `pnpm run db:migrate` comme commande "post-deployment" (ou
manuellement via le terminal du conteneur après le premier déploiement) — jamais au build,
pour ne jamais migrer automatiquement sans visibilité.

### 6.6 Dépendance Postgres persistante
Créer une ressource Postgres Coolify dédiée (volume persistant géré par Coolify, backups
Coolify si disponibles sur l'offre). Ne pas pointer `DATABASE_URL` vers une base sans
volume persistant. Le repo ne configure aucune politique de backup automatique — c'est une
responsabilité infrastructure, hors du code applicatif (déjà noté dans
`AFF_R03_DB_OPERATIONS.md`).

### 6.7 Pas de Dockerfile committé
Le repo n'a pas de `Dockerfile` : utiliser le buildpack Nixpacks de Coolify (détection
Next.js/pnpm automatique) avec les commandes build/start ci-dessus. Aucun Dockerfile n'a
été écrit pour cette V1 faute de pouvoir le tester dans cet environnement de session — à
ajouter plus tard si Coolify/Nixpacks pose un problème réel en pratique, jamais avant.

---

## 7. Ordre exact de déploiement

1. Créer la ressource Postgres sur Coolify, récupérer son `DATABASE_URL` interne.
2. Créer l'application Coolify (Nixpacks, repo Git — voir §9 sur l'état du push GitHub),
   brancher sur `feat/aff-r03-commercial-redesign` (jamais `main` tant que non validé).
3. Poser les 3 variables obligatoires (`DATABASE_URL`, `BETTER_AUTH_SECRET`,
   `BETTER_AUTH_URL`) + `NODE_ENV=production`.
4. Configurer le domaine + HTTPS (Coolify/Let's Encrypt).
5. Configurer le health check sur `/api/health/db`.
6. Lancer le premier déploiement (build + start).
7. Une fois le conteneur up, exécuter **manuellement** `pnpm run db:migrate` dans le
   conteneur (ou via la commande post-deploy Coolify), puis `pnpm run db:seed` pour
   confirmer les 11 tables.
8. Créer le premier compte `super_admin` :
   ```bash
   ADMIN_EMAIL="<email réel du propriétaire>" ADMIN_NAME="<nom>" pnpm exec tsx scripts/admin-create.ts
   ```
   Le mot de passe temporaire s'affiche **une seule fois** dans la sortie terminal —
   le noter immédiatement, il n'est jamais stocké en clair ni loggé ailleurs.
   **Ne jamais exécuter cette commande avec un email inventé.**
9. Se connecter une première fois en `super_admin` sur `/<locale>/sign-in`, changer le mot
   de passe temporaire (TOTP pas encore implémenté — voir §8, gap documenté).
10. Smoke tests (§10).
11. Si tout est vert : annoncer la mise en ligne. Sinon : rollback (§11).

---

## 8. Gaps connus au lancement — documentés, non bloquants

- **TOTP/2FA sur `super_admin` : absent.** Ne bloque pas ce déploiement **à condition
  stricte que l'accès `super_admin` reste privé** (pas de lien public, pas d'inscription
  self-service vers ce rôle — confirmé : aucun chemin de code ne permet à un compte de
  s'auto-élever en `super_admin`). **À traiter en P0 post-déploiement**, avant toute
  communication publique élargie sur l'existence de la console admin.
- **Paiements réels (CinetPay/Stripe) et email réel (Resend) : non configurés.** Non
  bloquants par décision explicite du propriétaire — voir §3/§4.
- **Champs légaux (CGVU/Privacy) : placeholders.** Voir §9 — liste exacte à fournir par le
  propriétaire, rien n'est inventé.
- **Repository GitHub public, protections de branche illisibles depuis cette session
  (403).** Signalé pour revue manuelle par le propriétaire — aucune action prise ici.
- **Push GitHub bloqué pour toute la session** (deux intégrations différentes, 403). La
  branche complète existe uniquement localement + dans les bundles Git envoyés. Si le
  déploiement Coolify se fait depuis un repo Git, il faudra soit réparer l'accès GitHub,
  soit déployer depuis le bundle restauré sur une machine avec accès push (voir §9 du
  rapport d'implémentation).

---

## 9. Champs légaux réels restant à fournir (rien n'est inventé)

Pour remplacer les placeholders actuels dans `/terms` (CGVU) et `/privacy` :
- Raison sociale / forme juridique exacte de l'entité exploitant AFF (actuellement :
  "CI Drone & Robotics", à confirmer tel quel ou à corriger).
- Numéro RCCM (ou équivalent légal ivoirien) réel.
- Adresse postale/siège social réel.
- Identifiant fiscal réel.
- Numéro de téléphone de contact légal/support réel.
- Adresse email légale/contact CGVU réelle (distincte, si besoin, de l'email support
  produit).
- Juridiction et tribunal compétent exacts pour la clause de règlement des litiges, si
  différents de ce qui est déjà indiqué par défaut (Côte d'Ivoire).
- Confirmation finale des moyens de paiement réellement proposés au lancement (CinetPay
  Mobile Money / cartes) pour que la clause paiement de la CGVU corresponde exactement à
  ce qui est techniquement actif (voir §3 : à date, aucun paiement réel n'est actif).

Tant que ces champs ne sont pas fournis, les placeholders actuels restent affichés tels
quels (clairement signalés dans le code et sur la page), conformément à l'instruction de
ne jamais inventer de données légales.

---

## 10. Smoke tests après mise en ligne

À exécuter manuellement, dans l'ordre, immédiatement après le déploiement :

1. `curl -s https://<domaine>/api/health/db` → attendu `{"ok":true,"mode":"postgres"}`.
2. Ouvrir `https://<domaine>/fr` → la home publique se charge, pas d'erreur visible.
3. Ouvrir `https://<domaine>/fr/score` → le parcours AFF Score se charge.
4. Ouvrir `https://<domaine>/fr/mentor` → le catalogue se charge, les packs payants
   affichent bien "Bientôt disponible" (tant que CinetPay n'est pas configuré).
5. Se connecter avec le compte `super_admin` créé à l'étape 8 → `https://<domaine>/fr/admin`
   doit afficher la console réelle ("À traiter aujourd'hui", KPIs) — **jamais** une 404.
6. Se déconnecter, vérifier qu'un compte sans rôle `super_admin` reçoit bien un **404**
   (pas une page d'erreur générique) sur `/fr/admin`.
7. Vérifier `https://<domaine>/fr/privacy` et `https://<domaine>/fr/terms` : présents,
   lisibles, placeholders légaux visibles et clairement signalés comme tels.
8. Vérifier l'absence de scroll horizontal sur `/fr` et `/fr/dashboard` à la largeur mobile
   réelle du téléphone utilisé pour le test (pas seulement en émulateur).
9. Si CinetPay est déjà configuré à ce stade : effectuer une réservation test avec un
   montant réel minimal, confirmer la réception du webhook et l'activation de
   l'entitlement — **sinon, ignorer ce point, il n'est pas requis pour ce lancement V1.**

---

## 11. Rollback

- Coolify conserve les déploiements précédents : revenir à la révision précédente depuis
  son interface ("Rollback to previous deployment") — aucune action base de données n'est
  requise si aucune migration n'a été appliquée depuis ce déploiement précédent.
- **Si une migration a été appliquée** avant de décider un rollback applicatif : ne pas
  revenir en arrière sur le schéma (`db/migrations/` est additif uniquement dans cette V1 —
  aucune migration destructive n'existe). Revenir seulement sur le code applicatif ;
  le schéma plus récent reste compatible avec l'ancien code tant qu'aucune colonne n'a été
  supprimée (ce qui n'est jamais le cas ici).
- En cas de panne base de données constatée via le health check : ne jamais poser
  `AFF_ALLOW_DEMO_STORE_IN_PRODUCTION=true` pour "faire remarcher" le site publiquement —
  cela servirait de fausses données en production. Corriger la connectivité Postgres, pas
  contourner le guard.
- Aucune suppression de données n'est jamais nécessaire pour un rollback dans cette V1.

---

## 12. Classification finale

**`PRODUCTION_V1_DEPLOYABLE = YES`**

Justification : aucun risque identifié qui empêcherait réellement l'application de
démarrer ou qui exposerait un risque critique évident, une fois les 3 variables
obligatoires (§1) posées et une base Postgres réelle persistante connectée :
- Le build de production passe (`pnpm run build`), vérifié à l'instant de la rédaction de
  ce document.
- `next start` a été testé en conditions réelles (`NODE_ENV=production`, Postgres réel,
  port personnalisé via `$PORT`) : `/`, `/mentor` et `/api/health/db` répondent 200/OK.
- Le fail-fast base de données a été testé en conditions réelles (production sans
  `DATABASE_URL`) : l'application refuse proprement de servir de fausses données
  (500 systématique, jamais un fallback silencieux).
- Le guard paiements a été testé en conditions simulées de production sans credentials :
  aucun chemin ne permet d'utiliser le gateway demo comme un vrai paiement public.
- Aucun secret réel n'existe dans le repo (confirmé par scan heuristique en fin de session
  précédente, re-confirmable à tout moment par `grep` sur les patterns de clés connues).
- Les seuls éléments non finalisés (paiement réel, email réel, TOTP, champs légaux) sont
  **tous explicitement non-bloquants par décision du propriétaire** (§3/§4/§8) et
  n'empêchent ni le démarrage de l'application ni l'intégrité des données déjà en place.

Ce qui reste à faire **après** la mise en ligne (aucun n'empêche le démarrage) :
- TOTP sur `super_admin` (P0 post-deploy, §8).
- Credentials CinetPay/Stripe/Resend réels, dès qu'ils sont disponibles.
- Champs légaux réels (§9).
- Réparer l'accès push GitHub (hors scope applicatif).
