# 🚀 VIBE CODING HACKATHON — TEAM PLAYBOOK (6 PERSONNES)

> **Objectif suprême** : Coder à 6 personnes assistées par IA sans jamais se marcher dessus, sans merge hell, et sortir un produit bluffant en un temps record.

---

## ⚠️ Les 3 Péchés Mortels du Vibe Coding en Équipe

1. **L'IA qui réécrit le monde** : Une IA qui refactorise l'arborescence, change les dépendances ou renomme les dossiers partagés.
2. **Le drift de contrat** : Le Frontend invente une API `/api/v1/generate-story` pendant que le Backend a codé `/api/story/create`.
3. **Le conflit Git insoluble** : Deux personnes qui éditent `App.tsx`, `schema.prisma` ou `package.json` en même temps.

---

## 🗺️ Répartition des 6 Rôles & Terrains de Jeu

Chaque personne prend **un rôle unique** et configure son IA avec le prompt correspondant dans `agent-configs/`.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        RÔLE 1 : LEAD ARCHITECT                         │
│           Garant des Contrats, Schéma DB, Types & Skeleton             │
└───────┬───────────────────────────────┬────────────────────────┬───────┘
        │                               │                        │
        ▼                               ▼                        ▼
┌──────────────────┐            ┌──────────────────┐    ┌──────────────────┐
│ RÔLE 2 : BACKEND │            │ RÔLE 3 : FRONT UI│    │  RÔLE 5 : AI &   │
│  APIs, Business  │            │ Design System,   │    │  INTEGRATIONS    │
│  Logic, DB Ops   │            │ Shell, Primitives│    │  Prompts, LLM/API│
└────────┬─────────┘            └────────┬─────────┘    └────────┬─────────┘
         │                               │                       │
         └───────────────┬───────────────┘                       │
                         ▼                                       │
                ┌──────────────────┐                             │
                │ RÔLE 4 : APP/UX  │◄────────────────────────────┘
                │ Pages Métier,    │
                │ Data Fetch, Flow │
                └────────┬─────────┘
                         │
                         ▼
                ┌──────────────────┐
                │ RÔLE 6 : QA /    │
                │ DEVOPS & DEMO    │
                │ Seed, Deploy, CI │
                └──────────────────┘
```

| Rôle | Nom de Code | Territoire de code exclusif (Dossiers) | Ne doit JAMAIS toucher sans accord |
|---|---|---|---|
| **1** | **Architect & Contracts** | `project/contracts/`, configs root | Ne touche pas aux composants UI ni aux handlers API métier |
| **2** | **Backend Core** | `project/server/src/api/`, `project/server/src/services/` | Ne touche pas au dossier `project/client/` ni au design |
| **3** | **Frontend UI / Design** | `project/client/src/components/ui/`, `project/client/src/styles/` | Ne touche pas aux hooks d'appels API ni au backend |
| **4** | **Frontend App & Flows** | `project/client/src/pages/`, `project/client/src/features/` | Ne redéfinit pas les composants UI de base (utilise ceux du Rôle 3) |
| **5** | **AI Engine & Prompts** | `project/server/src/ai/`, prompts LLM | Ne s'occupe pas du styling frontend ni du plumbing HTTP |
| **6** | **DevOps, QA & Demo** | `scripts/`, `tests/`, Docker, Vercel conf, `demo/` | Ne refactorise pas le code métier, ne fait que patcher ou mocker |

---

## ⛔ RÈGLE D'OR ABSOLUE : LA ZONE SANCTUAIRE (INTERDITE AUX IAS)
Pour garantir que l'infrastructure reste 100% stable et opérationnelle pendant les 32 heures, les composants suivants sont **strictement sanctuarisés et verrouillés** :
- 🔒 **`skills/**`** (exposés via `.agents/skills`, `.claude/skills`, `.cursor/skills`, `.windsurf/skills` et `AGENTS.md`) : Le catalogue complet des compétences communes.
- 🔒 **`scripts/**`** & **`*.sh`** : Les outils d'automatisation (sync.sh, check.sh, merge.sh, mode.sh, pitch.sh, seed.sh, voice.sh, info.sh, docker.sh, setup_agent.sh, protect.sh).
- 🔒 **`agent-configs/**`** & **Playbooks** : Les règles d'organisation de l'équipe.

👉 **Bouclier Git Pre-Commit** : Bloque automatiquement tout commit local d'IA touchant à ces fichiers.
👉 **Bouclier de Fusion (`./merge.sh`)** : Refuse catégoriquement de fusionner toute branche qui touche aux fichiers sanctuaires.
👉 **Règle absolue** : Tout le code produit doit se trouver exclusivement dans **`project/`** !

---

## 🎯 Catalogue des Skills Actifs (`skills/`)

Chaque IA doit consulter et appliquer le `SKILL.md` correspondant avant de produire ou réviser du code :

| Domaine | Skill à charger |
| :--- | :--- |
| Frontend / UI / CSS | `skills/anti-slop-frontend-design/SKILL.md` |
| Qualité de code (tous langages) | `skills/human-code-craft/SKILL.md` |
| C & Makefile (`project/c_engine/`) | `skills/epitech-c-coding-style/SKILL.md` |
| Audit & correctifs sécurité | `skills/deep-security-auditor/SKILL.md` |
| Tests unitaires & couverture | `skills/incremental-test-runner/SKILL.md` |
| Documentation technique | `skills/humanly-doc-craft/SKILL.md` |
| Slides & pitchs | `skills/anti-slop-presentations/SKILL.md` |
| Hackathon & workflow | `skills/token-governor/`, `seed-data-forge/`, `battle-pitch-forge/`, `safe-branch-merger/`, `metrics-viz-booster/` |

---

## 📡 Système de Synchronisation en Direct (Live Board)

Pour que chaque IA sache en permanence sur quoi travaillent les 5 autres :

1. **Un fichier d'état par IA dans `sync/agents/`** :
   - `sync/agents/agent-1.json` à `agent-6.json`.
   - **Pourquoi un fichier par agent ?** Parce que dans Git, 6 personnes qui éditent des fichiers différents n'ont **JAMAIS de conflit de merge** !
2. **Le tableau de bord global consolidé** :
   - [`sync/LIVE_BOARD.md`](file:///home/elias/perso/ia/agent_hack/sync/LIVE_BOARD.md) est recalculé automatiquement.
   - Les IAs lisent ce fichier en premier avant d'écrire la moindre ligne de code.
3. **Commandes ultra-rapides via `./sync.sh`** :
   ```bash
   # Voir ce que font les 6 IAs dans le terminal :
   ./sync.sh

   # Annoncer que je commence une tâche (ou mon IA le fait pour moi) :
   ./sync.sh work 2 "Création route /api/generate" "server/api/generate.ts"

   # Annoncer que ma tâche est terminée :
   ./sync.sh done 2 "Route /api/generate opérationnelle"
   ```

---

## 🛡️ Les 5 Règles d'Or pour Chaque IA

Collez ces règles dans vos `.cursorrules`, `CLAUDE.md`, ou instructions système d'IA :

1. **Règle du Contrat d'abord (Contract-First)** : Si une page a besoin d'une API, l'Architecte (Rôle 1) définit le type TypeScript / JSON Schema dans `contracts/`. Le Frontend mocke immédiatement la réponse et continue d'avancer sans attendre le Backend.
2. **Isolation stricte des fichiers** : Une IA n'a le droit d'écrire QUE dans son dossier dédié. Si elle a besoin d'une fonction externe, elle l'importe ou demande à la personne responsable de l'exposer.
3. **Interdiction de réinstaller ou changer les libs globales** : Seul le Lead Architect a le droit d'ajouter des dépendances globales dans le root `package.json` / `pyproject.toml`.
4. **Git Branching ultra-simple** :
   - Branche principale : `main`.
   - Branches de dev : `feat/r1-contracts`, `feat/r2-backend`, `feat/r3-ui`, `feat/r4-app`, `feat/r5-ai`, `feat/r6-deploy`.
   - Merges fréquents (toutes les 1 à 2 heures max) après validation rapide.
5. **Jamais de "Giant Refactor"** : Interdiction formelle de demander à l'IA "Refactor the project". Toujours lui donner des tâches chirurgicales (1 fonction, 1 composant, 1 endpoint).

---

## ⚡ Procédure de Lancement (Les 30 premières minutes)

1. **Minute 0 - 15 : Le Brainstorm & Stack**
   - Vous décidez de l'idée et de la stack (ex: Next.js + Tailwind + FastAPI ou Express + Gemini API).
2. **Minute 15 - 30 : Le Skeleton du Lead Architect**
   - Le **Rôle 1** initialise le repo, crée l'arborescence ci-dessus, initialise Git, et push sur `main`.
   - Chaque personne clone le repo et crée sa branche `feat/rX-...`.
   - Chaque personne charge son prompt dédié dans son outil IA (Antigravity, Cursor, Claude Code, etc.).
3. **Minute 30+ : Sprint en parallèle à 100%** !
