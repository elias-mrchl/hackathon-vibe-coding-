# 📡 LIVE BOARD — ÉTAT EN TEMPS RÉEL DES 6 IAs
> Ce fichier est le tableau de bord partagé. Chaque IA le consulte AVANT d'écrire du code pour ne jamais écraser le travail d'une autre IA.
> **Dernière mise à jour** : `2026-11-23 15:31:26`

---

## 🚦 Tableau Récapitulatif

| Agent | Rôle | Statut | Tâche En Cours | Fichiers Verrouillés / Modifiés | Dépendances / Attentes |
|---|---|---|---|---|---|
| **Agent 1** | **Lead Architect & Shared Contracts** | 🟢 [TERMINÉ] | Commit Git : fix(sync): prevent recursive hook trigger and ensure start notifications are sent to Discord | `contracts/example-feature.ts`<br>`schema.prisma` | Validation de l'\''équipe sur le sujet |
| **Agent 2** | **Backend Core & API Engine** | ⚪ [EN ATTENTE] | Attente des premiers contrats de l'Agent 1 | *Aucun* | Contrats dans contracts/ |
| **Agent 3** | **Frontend UI / Design System & Shell** | 🟢 [TERMINÉ] | Prêt pour le début du hackathon | `client/src/components/layout/Navbar.tsx`<br>`client/src/styles/theme.css` | Validation de la palette avec l'\''Agent 1 |
| **Agent 4** | **Frontend App & User Flows** | ⚪ [EN ATTENTE] | Attente des composants de l'Agent 3 & Contrats de l'Agent 1 | *Aucun* | Composants de l'Agent 3 & Mocks de l'Agent 1 |
| **Agent 5** | **AI Features & Prompt Engine** | 🟡 [EN COURS] | Conception du pipeline Gemini 2.5 Flash pour analyse multimodale | `project/server/src/ai/pipeline.ts` | Spécification des inputs/outputs |
| **Agent 6** | **DevOps, QA, Seed & Demo** | ⚪ [EN ATTENTE] | Mise en place du déploiement Vercel / Docker et script de seed | *Aucun* | Accès au repo GitHub |

---

## 📦 Ce que chaque Agent met à disposition des autres (Expose)

- **Agent 1 (Lead Architect & Shared Contracts)** :
  - ✅ Contracts & Mocks dans contracts/
- **Agent 3 (Frontend UI / Design System & Shell)** :
  - ✅ Composants UI dans client/src/components/ui/
- **Agent 5 (AI Features & Prompt Engine)** :
  - ✅ Fonctions d'inférence dans server/ai/
- **Agent 6 (DevOps, QA, Seed & Demo)** :
  - ✅ URL de staging et script de seed data

---
### 🛡️ Règle d'or pour les IAs :
1. **CONSULTER** ce fichier avant de coder.
2. **NE JAMAIS TOUCHER** aux fichiers listés dans la colonne *Fichiers Verrouillés* d'un autre agent.
3. **SIGNALER** immédiatement toute nouvelle tâche via `sync/agents/agent-X.json` ou `./sync.sh`.
