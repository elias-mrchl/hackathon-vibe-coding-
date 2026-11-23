# 📡 LIVE BOARD — ÉTAT EN TEMPS RÉEL DES 6 IAs
> Ce fichier est le tableau de bord partagé. Chaque IA le consulte AVANT d'écrire du code pour ne jamais écraser le travail d'une autre IA.
> **Dernière mise à jour** : `2026-11-23 18:02:14`

---

## 🚦 Tableau Récapitulatif

| Agent | Rôle | Statut | Tâche En Cours | Fichiers Verrouillés / Modifiés | Dépendances / Attentes |
|---|---|---|---|---|---|
| **Agent 1** | **Lead Architect & Shared Contracts** | 🟡 [EN COURS] | Définition des contrats de données GreenPulse (Audit, Empreinte Carbone, Recommandations) | `project/contracts/index.ts` | Choix du sujet |
| **Agent 2** | **Backend Core & API Engine** | ⚪ [EN ATTENTE] | En attente du lancement officiel (Samedi 09h30) | `project/server/src/api/auth.ts` | Contrats dans contracts/ |
| **Agent 3** | **Frontend UI / Design System & Shell** | ⚪ [EN ATTENTE] | En attente du lancement officiel (Samedi 09h30) | `project/client/src/components/ui/Modal.tsx` | Validation de la charte |
| **Agent 4** | **Frontend App & User Flows** | ⚪ [EN ATTENTE] | En attente du lancement officiel (Samedi 09h30) | `project/client/src/layouts/AppLayout.tsx` | Composants de l'Agent 3 & Mocks de l'Agent 1 |
| **Agent 5** | **AI Features & Prompt Engine** | ⚪ [EN ATTENTE] | Configuration du SDK d'IA et tests des prompts initiaux | *Aucun* | Spécification des inputs/outputs attendus |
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
