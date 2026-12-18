# AFF-R02 — Blueprint : Coaching-First UX, Gamification & Super Admin

> Branche : `design/aff-r02-coaching-ux` (basée sur l'audit validé `audit/aff-r01-87842b9`, SHA initial `87842b9e36d6092ccd59a35a32625f0b6cc66586`).
> Règle produit directrice : **AFF cache la complexité de ses moteurs et montre au fondateur uniquement la prochaine action utile.**
>
> **Note R03** : ce document et `aff-r02-prototype.html` (voisin dans ce dossier) sont les deux seuls artefacts R02 réellement produits par Antigravity et fournis par le propriétaire. Les branches Git `audit/aff-r01-87842b9` et `design/aff-r02-coaching-ux` qu'ils mentionnent n'existent pas dans ce dépôt GitHub — voir `AFF_R03_PREFLIGHT.md`. Ils sont conservés ici comme **référence produit et UX**, jamais comme code de production : le prototype HTML n'est pas copié tel quel, sa logique est réimplémentée avec le design system AFF R03 (violet/lavande/ink, composants réutilisables, mobile-first).

---

## 1. Gamification professionnelle : **Momentum** (sans `/100`, points discrets)

Le **Momentum** traduit simplement la **dynamique d'avancement récente** du fondateur. Il n'est **jamais affiché sur `/100`**, ne met **pas** de compteurs de points en avant, et n'est **ni** un score de viabilité startup, **ni** une prédiction de réussite, **ni** un classement.

### Séparation stricte des 3 notions

| Notion | Ce qu'elle affiche au fondateur | Ce qu'elle n'est PAS |
|---|---|---|
| **Momentum** (indicateur qualitatif hebdo) | Rythme qualitatif sobre (`En pause`, `Démarrage`, `Régulière`, `Forte`) + nombre d'actions concrètes réalisées cette semaine (ex. *« 3 actions cette semaine »*) | **Jamais** un score `/100`, ni une perte en cas de pause |
| **AFF Score** (0–100 + niveau de confiance) | Diagnostic synthétique vulgarisé avec 3 priorités + plan 30/60/90 j | Garantie de réussite ou de financement |
| **Readiness Engine** (interne multi-dimensions) | Moteur détaillé existant (`lib/readiness/*`), preuves, confiance, pondérations par stade | Exposé tel quel au nouveau fondateur |

### Actions internes alimentant la dynamique Momentum (points non exposés en UI)

Le moteur peut utiliser une pondération interne simple pour qualifier le rythme hebdomadaire (`Démarrage` / `Régulière` / `Forte`), **sans afficher de `+10 pts` / `+15 pts` intrusifs** côté fondateur :
- Exercice AFF Lab terminé
- Étape / hypothèse documentée
- Assessment AFF Score terminé
- Tâche Roadmap complétée
- Preuve terrain ajoutée
- Séance Mentor préparée ou réalisée

*Règles UX* : pas de `/100`, pas de streak punitif, pas de leaderboard, pas de confettis excessifs, pas de badges décoratifs. Seule une micro-animation sobre (`180–220 ms`, `prefers-reduced-motion`) confirme chaque checkpoint important.

---

## 2. Étapes guidées (ex-« Micro-missions »)

Le terme interne **micro-mission** est remplacé côté utilisateur par **`Étapes`** / **`Ma prochaine étape`** (plus naturel, moins scolaire/gamifié).

Les longs parcours (`lib/readiness/questions.ts`, onboarding Digital Twin, exercices Lab) sont découpés en étapes de **2 à 5 minutes** :
- **1 écran = 1 question** (ou 1 petit groupe cohérent max).
- **Temps estimé visible** (`2 min`, `3 min`, `4 min`).
- **Auto-sauvegarde** à chaque réponse + reprise immédiate.
- **Accès discret à Mentor** (« Bloqué ? Parler à un mentor ») présent à chaque étape.
- **Écriture directe dans les moteurs existants** (`Digital Twin`, `ReadinessAssessment`, `Lab`, `Tasks`).

---

## 3. Déblocage progressif + Mentor toujours accessible

```mermaid
flowchart LR
  A["Nouveau fondateur"] --> B["Profil rapide (2 min)"]
  B --> C["Mini-diagnostic AFF Score (5 min)"]
  C --> D["3 priorités claires"]
  D --> E["Prochaine étape (2–5 min)"]
  E --> F["AFF Lab (6 exercices)"]
  F --> G["Roadmap 30/60/90 j"]
  G --> H["Outils avancés (Pitch, Financials, Data Room)"]
  M["AFF Mentor (accessible à tout moment)"] -.-> B
  M -.-> C
  M -.-> E
  M -.-> F
  M -.-> G
```

- **Pitch Lab**, **Financials** et **Data Room** restent **intégralement conservés** dans le sous-menu repliable **« Outils avancés »**, proposés contextuellement dès qu'ils deviennent utiles.
- **AFF Mentor** n'est **pas** verrouillé en fin de parcours : un accès discret et rassurant est disponible **à toutes les étapes** (nav, étapes, checkpoint, diagnostic, barre mobile).

---

## 4. AFF Mentor — Orienté résultat & accessible partout

Le fondateur voit d'abord le **résultat concret** de la séance (pas la mécanique interne) :
1. **Ce que vous obtenez** : un plan d'action priorisé sur 30 jours, les 3 hypothèses critiques à tester en priorité, la réponse directe à votre blocage actuel et un **compte-rendu écrit** injecté dans votre feuille de route.
2. **Objectifs fréquents** : *Débloquer mon offre*, *Valider mon prix*, *Structurer ma prospection*, *Préparer une présentation*.
3. **Sélection créneau** + **Paiement** (Carte · Mobile Money — *tarif final à valider*).
4. **Préparation automatique transparente** : réutilise sans redemander votre profil projet, votre AFF Score, vos exercices Lab et votre plan 30/60/90 j.
5. **Séance 1:1** → **Compte-rendu structuré** → **Actions suivies dans le Dashboard**.

---

## 5. Rôle `SUPER_ADMIN` & Console `/admin` orientée « À traiter aujourd'hui »

### Hiérarchie RBAC distincte
```ts
type PlatformRole = "founder" | "mentor" | "admin" | "super_admin";
```
- `/admin` est **strictement absent** de toute navigation publique ou Founder.
- Double barrière serveur : `requireSession()` + `requireRole(["super_admin"])` dans `app/[locale]/admin/layout.tsx` **et** dans chaque Server Action / Route Handler admin.
- Mode dynamique obligatoire (`force-dynamic`) + `robots: { index: false, follow: false }` + `disallow` dans `robots.ts`.

### Structure prioritaire de `/admin`
1. **Bloc principal « À traiter aujourd'hui »** (actions concrètes triées par urgence) :
   - Séances Mentor à préparer / comptes-rendus à envoyer
   - Candidats inactifs (> 7 j) à relancer avec bienveillance
   - Nouveaux achats ou demandes nécessitant un suivi
2. **KPIs de pilotage** (inscrits, score moyen, séances Mentor, inactifs)
3. **Funnel de conversion (11 étapes)** pour repérer les points d'abandon
4. **Activity Feed** (architecture compatible SSE/WebSocket ultérieurement, refresh serveur léger en V1 — aucun polling agressif)
5. **Fiche détaillée candidat** : identité & startup, dynamique Momentum (qualitative), AFF Score + historique des assessments, réponses Lab, Roadmap, réservations & paiements, comptes-rendus, timeline complète, actions système.

---

## 6. Sécurité & Provisioning Super Admin (`pnpm admin:create`)

**Interdictions absolues respectées** : aucun email owner inventé, aucun mot de passe en dur dans Git, `.env.example`, README, rapports, code TypeScript ou logs persistants.

### Spécification du script `pnpm admin:create` (à implémenter en Phase A après Auth + PostgreSQL)
1. Lit l'adresse email explicitement passée via prompt interactif CLI (`--email` refusé si absent ou invalide).
2. Vérifie l'unicité et que le rôle est attribué côté DB uniquement.
3. Génère un mot de passe temporaire cryptographiquement aléatoire (`crypto.randomBytes(24).toString("base64url")`).
4. Stocke **uniquement** le hash (Argon2id ou bcrypt coût ≥ 12) + `must_change_password = true` + `role = "super_admin"`.
5. Affiche le mot de passe temporaire **une seule fois** dans le terminal (`stdout`), sans écriture fichier ni log.
6. Force le changement de mot de passe à la première connexion.
7. Journalise l'événement `admin.account_created` (email masqué/hashé, acteur, timestamp — **jamais** le mot de passe).
8. **Avant mise en production** : activation obligatoire du **TOTP/2FA** pour tout compte `super_admin`.

---

## 7. Prototype interactif & captures (8 écrans exigés)

Prototype autonome : [aff-r02-prototype.html](file:///home/antigravity/AfricaFoundersFactory/AFF/audit-assets/aff-r02-prototype.html)

| # | Écran | Capture |
|---|---|---|
| 1 | Dashboard Founder desktop (1440 px) | `audit-assets/r02-screenshots/01_founder_dashboard_desktop.png` |
| 2 | Dashboard Founder mobile (390 px) | `audit-assets/r02-screenshots/02_founder_dashboard_mobile.png` |
| 3 | Écran micro-mission (2–5 min) | `audit-assets/r02-screenshots/03_micro_mission.png` |
| 4 | Écran réussite / checkpoint | `audit-assets/r02-screenshots/04_checkpoint_success.png` |
| 5 | Parcours AFF Score | `audit-assets/r02-screenshots/05_aff_score.png` |
| 6 | Parcours réservation AFF Mentor | `audit-assets/r02-screenshots/06_mentor_booking.png` |
| 7 | Dashboard Super Admin (`/admin`) | `audit-assets/r02-screenshots/07_super_admin_dashboard.png` |
| 8 | Fiche détaillée candidat (`/admin/candidates/[id]`) | `audit-assets/r02-screenshots/08_super_admin_candidate.png` |

*(Les fichiers de captures et le chemin local `audit-assets/` référencés ci-dessus n'ont pas été fournis avec ce document et n'existent pas dans ce dépôt — seul le prototype HTML voisin, `aff-r02-prototype.html`, est disponible ici.)*
