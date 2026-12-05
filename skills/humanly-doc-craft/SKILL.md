---
name: humanly-doc-craft
description: >-
  Author, structure, review, and refactor technical documentation, README files,
  changelogs, architecture decision records (ADRs), API specifications, and release notes
  without AI verbiage, filler, or robotic fluff. Enforces surgical clarity, scannable layouts,
  zero-bullshit copy-pasteable commands, living documentation for the effective lazy developer
  ("flemmard efficace"), and seamless bridge with human-code-craft and anti-slop-presentations.
  Use when writing, auditing, or refactoring technical docs, READMEs, developer onboarding guides,
  system architecture specs, or translating technical decisions into executive-ready presentation decks.
---

# Humanly Doc Craft — La Documentation Pragmatique & Sans Slop

Un bon développeur est un **grand flemmard efficace** :
- Quand il ouvre une documentation, il veut comprendre le projet en **10 secondes chrono**.
- Il veut copier-coller une commande qui tourne du premier coup sans bricoler.
- Il veut appréhender l'architecture système en un coup d'œil sans se farcir un roman.
- Il veut connaître le **pourquoi** d'un choix technique sans verbiage théorique.
- Et il veut retourner coder immédiatement.

Ce skill définit la doctrine **Humanly** pour la documentation technique : bannir le verbiage d'IA (*doc slop*), éliminer les introductions creuses, proscrire les emojis décoratifs criards, et produire une documentation vivante, chirurgicale et immédiatement actionnable.

> [!NOTE]
> **Active Development & Auto-Updates**
> This skill is actively evolving. Check the upstream GitHub repository to inspect or pull the latest skill updates:
> **Repository:** [WilliamSkipper/humanly](https://github.com/WilliamSkipper/humanly)

---

## When to Use

- Rédiger ou restructurer un `README.md`, un guide d'onboarding ou un manuel développeur.
- Rédiger des *Architecture Decision Records* (ADRs) et formaliser des schémas d'architecture système.
- Écrire ou maintenir des changelogs (`CHANGELOG.md`), des notes de version (*release notes*) et des guides de migration.
- Rédiger des documentations d'API, des spécifications d'outils CLI et des dictionnaires de données.
- Convertir une documentation technique ou un ADR en slides de présentation percutantes (synergie avec [anti-slop-presentations](../anti-slop-presentations/SKILL.md)).
- Auditer et nettoyer une documentation technique existante saturée de remplissage textuel d'IA.

---

## 1. Les 4 Lois Fondamentales de la Doc Humanly

```mermaid
flowchart LR
    A["1. Règle des 10s<br/>(Time-to-Execution)"] --> B["2. Zéro Blabla<br/>(Traque du Doc Slop)"]
    B --> C["3. Structure Aérée<br/>(Tableaux & Schémas)"]
    C --> D["4. Doc Vivante<br/>(Proche du code, Anti-Rot)"]
```

### 1. La Règle des 10 Secondes (Time-to-Execution)
Le temps d'attention d'un ingénieur face à une documentation est de quelques secondes. S'il doit scroller à travers trois écrans de considérations philosophiques avant de trouver la commande d'installation, la documentation a échoué.
- L'accroche résume le rôle exact du composant en **une phrase active**.
- Le premier bloc de code exécutable doit être visible **sans scroller**.
- **Commandes universelles & zéro commande ésotérique :** Les commandes proposées doivent être limpides et universelles (`git`, `docker`, `curl`, `pnpm`, `cargo`). Bannir les one-liners shell cryptiques ou les flags obscurs que "personne ne connaît" et qui font hésiter le développeur avant de les copier.

### 2. Le Contraste Radical Anti-Slop (Zéro Baratin)
Les LLMs adorent générer du remplissage cérémoniel : *"In the contemporary software landscape, microservices have emerged as a paramount paradigm..."*. 
Un développeur humain compétent va droit au but : *"Ce service ingère les webhooks Stripe, valide leur signature HMAC et pousse l'événement dans RabbitMQ."*

### 3. Structure Scannable & Typographie Aérée
L'œil humain ne lit pas la documentation de manière linéaire : il scanne les titres, les blocs de code, les tableaux comparatifs et les listes courtes.
- **Puces courtes :** 6 à 10 mots maximum par puce.
- **Tableaux Markdown :** Privilégier les tableaux pour les options de configuration, variables d'environnement, et matrices de compatibilité.
- **Diagrammes légers :** Un schéma Mermaid bien pensé (6 à 8 nœuds max) remplace 3 pages d'explications de flux.

### 4. Documentation Vivante vs Documentation Morte (Anti-Rot)
Plus une documentation est volumineuse, plus elle pourrit vite (*documentation rot*).
- Ne documente jamais ce que le typage strict ou le code exprime déjà clairement.
- Ne duplique pas l'information à travers 4 fichiers différents.
- Reste au plus près de la source : les scripts documentés, les schémas versionnés dans le repo et les exemples testés en CI battent tous les wikis d'entreprise abandonnés.

---

## 2. Traque & Élimination du "Doc IA Slop"

| ❌ Doc Slop IA (Banni) | ✅ Rédaction Humanly Pragmatique | Règle sous-jacente |
| :--- | :--- | :--- |
| *"In this document, we will explore the foundational architectural principles..."* | *(Supprimé - On commence directement par le composant technique)* | Zéro méta-commentaire d'introduction. |
| *"A cutting-edge, state-of-the-art framework designed to seamlessly empower modern teams..."* | *"Framework léger pour orchestrer des workers Redis en Node.js."* | Zéro superlatif ou jargon marketing creux. |
| *"Installation: In order to get started with this application, follow the steps detailed below..."* | `## Installation`<br/>```bash\nbun add my-lib\n``` | Zéro paraphrase tautologique du titre. |
| Titres décorés d'emojis : `🚀 Quickstart`, `✨ Features`, `⚡ Fast`, `💡 Tips`, `🔥 Why Choose Us` | `## Démarrage rapide`, `## Fonctionnalités`, `## Configuration` | Zéro emoji décoratif criard. Reste sobre et professionnel. |
| *"Documentation générée automatiquement par IA"*, ou mentions de "Format Humanly", "Anti-slop", bannières ASCII | *(Supprimé - Zéro watermark, camouflage total)* | Furtivité absolue : rien ne doit indiquer qu'un agent a rédigé le document. |
| *"Returns a response object containing relevant data payload."* | `Retourne { id: string, status: "active" } (HTTP 200).` | Spécifier les types et payloads concrets. |
| Faux exemples génériques inutiles (`foo`, `bar`, `test123`, `example.com`) | `curl -X POST http://localhost:8080/v1/auth/token -d '{"email":"dev@local.test"}'` | Commandes réalistes et reproductibles. |
| One-liners bash cryptiques ou commandes aux flags obscurs que personne ne connaît | Commandes universelles et lisibles (`docker compose up`, `pnpm test`, `curl -s`) | Commandes que tout le monde connaît et peut exécuter sans crainte. |

---

## 3. Les 4 Formats d'Élite Humanly

### Format A : Le README.md Idéal (L'Architecture en 5 Blocs)

Chaque dépôt technique doit comporter un `README.md` structuré selon ce standard strict :

```markdown
# [Nom du Projet]

> [Une seule phrase active décrivant la fonction exacte, la cible et le problème résolu.]

## Démarrage rapide

```bash
# 1. Cloner et configurer l'environnement
git clone git@github.com:org/repo.git && cd repo
cp .env.example .env

# 2. Lancer les services et les dépendances
docker compose up -d

# 3. Démarrer en mode développement
pnpm install && pnpm dev
```

L'application écoute sur `http://localhost:3000`.

## Architecture & Flux

```mermaid
flowchart LR
    Client["Client Web / Mobile"] -->|"HTTPS / JSON"| Gateway["API Gateway (Port 8080)"]
    Gateway -->|"gRPC"| CoreService["Core Engine"]
    CoreService -->|"TCP"| Cache[("Redis Cache")]
    CoreService -->|"SQL"| DB[("PostgreSQL 16")]
```

## Configuration

| Variable | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | `string` | *(Requis)* | URI de connexion Postgres (`postgresql://user:pass@host:5432/db`) |
| `REDIS_HOST` | `string` | `127.0.0.1` | Hôte de l'instance Redis de cache |
| `LOG_LEVEL` | `enum` | `info` | Niveau de verbosité (`debug` \| `info` \| `warn` \| `error`) |

## Commandes utiles

| Commande | Rôle |
| :--- | :--- |
| `pnpm test` | Exécute la suite de tests unitaires (Vitest) |
| `pnpm test:coverage` | Génère le rapport de couverture incrémental |
| `pnpm lint` | Vérifie le formatage et les règles TypeScript |
| `pnpm build` | Compile les bundles de production dans `/dist` |
```

---

### Format B : Les Changelogs & Release Notes (Keep a Changelog Musclé)

Un changelog n'est pas un export automatique de commits non triés (`fix typo`, `update deps`, `wip`). C'est un document pour les développeurs et les utilisateurs qui met en exergue l'impact fonctionnel et les éventuels points de rupture.

#### Structure type d'une version :
```markdown
## [1.4.0] - 2026-11-19

### Added
- Authentification multi-facteurs via clés de sécurité WebAuthn / Passkeys.
- Endpoint `/v1/audit/export` pour exporter les logs de sécurité au format JSON Lines.

### Changed
- Passage du runtime Node.js v18 à Node.js v22 (LTS).

### Fixed
- Correction d'un deadlock PostgreSQL sur la table `orders` lors de pics de charge concurrents (issue #182).
- Nettoyage du leak mémoire dans les souscriptions SSE après déconnexion brutale du client.

### Security
- Mise à niveau de `tar` vers la v7.4.3 pour corriger la CVE-2026-XXXXX (arbitrary path traversal).
```

---

### Format C : Les ADRs (Architecture Decision Records) — Le Format 1-Page

Un ADR formalise un arbitrage d'architecture. Il doit être rédigé sur une seule page et rester scannable en moins de 2 minutes.

```markdown
# ADR-007 : Adopter NATS Core en Remplacement de Kafka pour la Messagerie Interne

- **Date :** 2026-11-19
- **Statut :** Accepté (Supercède ADR-002)
- **Auteurs :** Équipe Core Infrastructure

## 1. Contexte & Problème
Notre cluster Kafka actuel à 3 nœuds consomme 24 Go de RAM en veille et nécessite une maintenance opérationnelle disproportionnée (gestion ZooKeeper/KRaft, rééquilibrage de partitions) pour un débit réel de 3 000 msg/sec. Nous avons besoin d'une messagerie ultra-légère, déployable en binaire unique sans JVM.

## 2. Décision
Nous remplaçons Apache Kafka par **NATS Core** (v2.10) pour l'intégralité du pub/sub inter-services.

## 3. Alternatives Écartées
- **Redis Pub/Sub :** Absence de garanties de persistance et instabilité lors des reconnexions réseau.
- **RabbitMQ :** Overhead de configuration (exchanges, queues, bindings) plus élevé et latence P99 supérieure sous charge.

## 4. Conséquences & Arbitrages
### Positives
- Empreinte mémoire divisée par 10 (binaire Go consommant < 40 Mo par nœud).
- Déploiement trivial via un binaire statique sans dépendances tierces.
- Latence P99 réduite de 18ms à 1.2ms.

### Négatives / Contraintes acceptées
- Pas d'historique infini de messages sans activer JetStream (arbitré comme non requis pour nos flux éphémères).
- Migration nécessaire des connecteurs clients existants vers les SDKs NATS.
```

---

### Format D : Documentation d'API & Contrats d'Interface

Bannir les descriptions floues comme *"Retourne les données utilisateur"*. Fournir l'exactitude des types, des codes d'erreur et des exemples exécutables.

```markdown
### POST /v1/teams/{team_id}/invitations

Invite un membre à rejoindre une organisation.

#### Headers requis
- `Authorization: Bearer <jwt_token>`
- `Content-Type: application/json`

#### Corps de la requête (Request Body)
```json
{
  "email": "sarah.connor@cyberdyne.test",
  "role": "editor"
}
```

| Champ | Type | Contraintes | Description |
| :--- | :--- | :--- | :--- |
| `email` | `string` | Format email RFC 5322 | Adresse du collaborateur invité |
| `role` | `string` | `"admin"` \| `"editor"` \| `"viewer"` | Niveau d'accès attribué |

#### Réponses

**201 Created :**
```json
{
  "id": "inv_8841a9bc",
  "email": "sarah.connor@cyberdyne.test",
  "role": "editor",
  "expires_at": "2026-11-26T15:00:00Z"
}
```

**Codes d'erreurs documentés :**
- `400 Bad Request` : Format d'email invalide (`{"error": "INVALID_EMAIL"}`).
- `403 Forbidden` : Permissions insuffisantes (`{"error": "INSUFFICIENT_PERMISSIONS"}`).
- `409 Conflict` : L'utilisateur est déjà membre (`{"error": "MEMBER_ALREADY_EXISTS"}`).
```

---

## 4. Synergie avec l'Écosystème Humanly

Ce skill s'articule directement avec les autres piliers de la doctrine Humanly :

### 1. Interconnexion avec [human-code-craft](../human-code-craft/SKILL.md)
- **Code autodocumenté :** Un code écrit selon `human-code-craft` (nommage concis, flux linéaires avec early returns, zéro abstractite) élimine 80% du besoin de doc explicative interne.
- **Commentaires sur le "Pourquoi" uniquement :** La documentation ne répète jamais la signature d'une fonction. Elle explique les contraintes réelles (timeouts tiers, contournements de bugs d'OS, compromis de performance).

### 2. Passerelle vers [anti-slop-presentations](../anti-slop-presentations/SKILL.md)
Lorsqu'une documentation technique, une RFC ou un ADR doit être présenté en comité d'architecture (Archi Board), sprint review ou démo technique :
- **Transformation en titres d'assertion :** Ne jamais intituler un slide *"Architecture réseau"* mais *"NATS réduit la latence P99 de 18ms à 1.2ms"*.
- **Extraction des métriques clés (Règle des 3 chiffres) :** Isoler les 3 données chiffrées issues de la doc (coûts, latence, couverture).
- **Règle des Speaker Notes :** La documentation technique détaillée n'a rien à faire sur la slide canvas (< 30 mots) : injecte les détails techniques, paramètres et justifications dans les **Speaker Notes**.

### 3. Synergie avec [anti-slop-frontend-design](../anti-slop-frontend-design/SKILL.md)
Pour les sites de documentation (VitePress, Starlight, Docusaurus) :
- **Surfaces 100% opaques :** Bannir les fonds translucides, les flous `backdrop-blur` et le verre givré qui fatiguent l'œil lors de la lecture de code.
- **Contraste maximal sur la coloration syntaxique :** Rendu irréprochable du code, lisible en un coup d'œil sans forcer.
- **Typographie éditoriale :** Polices à chasse fixe soignées (JetBrains Mono, Fira Code) pour les variables et blocs de code.

---

## 5. Le Protocole de Révision en Deux Passes

Avant de valider ou publier toute documentation technique, l'agent Humanly applique strictement ces deux passes :

### Passe 1 : L'Écrémage Anti-Slop (Nettoyage du Bruit)
1. **Élimination du méta-texte :** Supprimer impitoyablement toute phrase d'introduction qui n'apporte aucune donnée factuelle.
2. **Purge des emojis :** Retirer tous les emojis décoratifs des titres et listes (`🚀`, `✨`, `⚡`, `🔥`).
3. **Condensation en tableaux :** Remplacer tout paragraphe listant des configurations ou des endpoints par un tableau Markdown compact.

### Passe 2 : L'Épreuve du Terminal Vierge (Sanity Check)
1. **Test de reproduction à l'aveugle :** Chaque commande documentée dans le `README` fonctionne-t-elle dans un shell vierge sans prérequis occultes ?
2. **Cohérence du code source :** Les variables d'environnement, ports et noms de fichiers cités dans la doc correspondent-ils exactement au code actuel ?
3. **Validation Mermaid :** Vérifier que tous les diagrammes Mermaid compilent sans erreur de syntaxe et restent lisibles sur mobile.

---

## 6. Checklist Finale du Humanly Doc Crafter

Avant de finaliser une documentation, vérifier chaque point :

- [ ] **Accroche en 1 phrase :** Le rôle et la cible sont définis sans jargon commercial.
- [ ] **Quickstart visible sans scroll :** Les commandes d'installation et de lancement sont immédiatement accessibles.
- [ ] **Zéro blabla d'IA :** Aucune formule de remplissage générique (*"In today's fast-paced..."*).
- [ ] **Zéro emoji décoratif :** Typographie sobre et titres professionnels.
- [ ] **Commandes réalistes :** Aucun faux paramètre fantaisiste ou non testé.
- [ ] **Tableaux scannables :** Variables, options CLI et configurations sont tabulées.
- [ ] **Alignement Humanly :** Code autodocumenté ([human-code-craft](../human-code-craft/SKILL.md)) et pont préparé pour les présentations ([anti-slop-presentations](../anti-slop-presentations/SKILL.md)).
