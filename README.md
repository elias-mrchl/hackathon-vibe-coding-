# ⚡ Système d'Agents & Playbook pour Hackathon Vibe Coding (6 Personnes)
### 🎮 Spécial Vibe Coding Arena II (EuraTechnologies - 5 & 6 Décembre)

Bienvenue dans le kit de survie et d'accélération pour votre participation à la **Vibe Coding Arena II (VCA 2)** à **EuraTechnologies (Lille)** !

Consultez immédiatement :
- 🏆 [VCA2_STRATEGY.md](file:///home/elias/perso/ia/agent_hack/VCA2_STRATEGY.md) : **Stratégie de victoire, grille de notation officielle (25 pts), format des battles 1v1 et règles anti-crash**.
- 💻 [MULTI_PC_SYNC.md](file:///home/elias/perso/ia/agent_hack/MULTI_PC_SYNC.md) : **Comment synchroniser les 6 ordinateurs sans conflit Git (Git Auto-Sync + Webhook Discord)**.
- 📡 [sync/LIVE_BOARD.md](file:///home/elias/perso/ia/agent_hack/sync/LIVE_BOARD.md) : **Tableau de bord en temps réel de ce que font les 6 IAs**.
- 📘 [TEAM_PLAYBOOK.md](file:///home/elias/perso/ia/agent_hack/TEAM_PLAYBOOK.md) : **Les règles de collaboration et isolation des 6 IAs**.

---

## 💡 Le Problème du Vibe Coding à Plusieurs
En hackathon solo, l'IA est un superpouvoir. À 6 personnes, sans organisation stricte, **l'IA devient un cauchemar** :
- L'IA de Bob supprime les routes de l'IA d'Alice.
- L'IA de Chloé invente des endpoints qui n'existent pas dans le backend de David.
- Des conflits Git insolubles apparaissent toutes les 30 minutes.

Ce kit résout ce problème en instaurant un **système de bacs à sable étanches (sandboxes)** et un protocole **Contract-First**.

---

## 👥 Les 6 Rôles Définis

| # | Rôle | Titre | Dossiers sous sa responsabilité |
|---|---|---|---|
| **1** | [01-lead-architect.md](file:///home/elias/perso/ia/agent_hack/agent-configs/01-lead-architect.md) | **Lead Architect & Contracts** | `contracts/`, `prisma/`, configs root, BDD schema |
| **2** | [02-backend-core.md](file:///home/elias/perso/ia/agent_hack/agent-configs/02-backend-core.md) | **Backend Core & API** | `server/api/`, `server/routes/`, `server/services/` |
| **3** | [03-frontend-ui-designer.md](file:///home/elias/perso/ia/agent_hack/agent-configs/03-frontend-ui-designer.md) | **Frontend UI & Design System** | `client/src/components/ui/`, `styles/`, Landing Page |
| **4** | [04-frontend-app-flows.md](file:///home/elias/perso/ia/agent_hack/agent-configs/04-frontend-app-flows.md) | **Frontend App & User Flows** | `client/src/pages/`, `features/`, `hooks/`, App State |
| **5** | [05-ai-features-engine.md](file:///home/elias/perso/ia/agent_hack/agent-configs/05-ai-features-engine.md) | **AI Features & Prompt Engine** | `server/ai/`, prompts, agents, modèles LLM |
| **6** | [06-devops-qa-demo.md](file:///home/elias/perso/ia/agent_hack/agent-configs/06-devops-qa-demo.md) | **DevOps, QA, Seed & Demo** | `scripts/`, Docker, Vercel/Cloud, `demo/` |

---

## 🚀 Mise en Route Express (en 2 minutes)

Chaque membre de l'équipe clone le repo, puis exécute le script avec son numéro de rôle :

```bash
# 1. Exemple pour la personne qui prend le rôle 3 (Frontend UI) :
./setup_agent.sh 3

# 2. Vérifier que la machine est 100% prête et envoyer le bilan de santé sur Discord :
./check.sh

# 3. Lancer l'application complète dans Docker (Hot-Reload actif) :
./docker.sh
```

Ce script génère automatiquement en local les fichiers d'instructions adaptés pour son outil d'IA :
- `.cursorrules` (pour Cursor)
- `CLAUDE.md` (pour Claude Code et Antigravity)
- `.windsurfrules` (pour Windsurf)

---

## 📖 Règle Fondamentale : "Contract-First"

Pour que le Frontend (Rôles 3 & 4) n'attende **JAMAIS** le Backend (Rôles 2 & 5) :
1. L'Architecte (Rôle 1) crée un fichier dans [`contracts/`](file:///home/elias/perso/ia/agent_hack/contracts/example-feature.ts) avec l'interface et un objet `MOCK_...`.
2. Le Frontend code sa page directement avec le mock.
3. Le Backend code l'endpoint qui renvoie exactement cette interface.
4. Au moment du branchement final : il suffit de passer `USE_MOCK = false` !

Consultez le guide complet dans [TEAM_PLAYBOOK.md](file:///home/elias/perso/ia/agent_hack/TEAM_PLAYBOOK.md).
