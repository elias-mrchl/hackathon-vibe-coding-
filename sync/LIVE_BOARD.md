# 📡 LIVE BOARD — ÉTAT EN TEMPS RÉEL DES 9 IAs
> Ce fichier est le tableau de bord partagé. Chaque IA le consulte AVANT d'écrire du code pour ne jamais écraser le travail d'une autre IA.
> **Dernière mise à jour** : `2026-12-05 14:12:06`

---

## 🪙 Compteur Global de Tokens (9 IAs)

- **Total Global** : `0` tokens (`0` in / `0` out)
- **Appels IA** : `0` | **Coût estimé** : `$0.000000`

---

## 🚦 Tableau Récapitulatif

| Agent | Rôle | Statut | Tokens | Tâche En Cours | Fichiers Verrouillés / Modifiés | Dépendances / Attentes |
|---|---|---|---|---|---|---|
| **Agent 1** | **e1 : Lead Architect & Shared Contracts** | 🟢 [TERMINÉ] | `0` (0x) | Carte interactive Leaflet ajoutée avec marqueurs Parcoursup et synchro cartes | `project/client/index.html`<br>`project/client/css/base.css`<br>`project/client/js/app.js`<br>`project/client/js/i18n.js` | - |
| **Agent 2** | **Ar1 : Backend Core & API Engine** | ⚪ [EN ATTENTE] | `0` (0x) | En attente du lancement officiel (Samedi 09h30) | *Aucun* | - |
| **Agent 3** | **WIWI : Frontend UI / Design System & Shell** | 🟢 [TERMINÉ] | `0` (0x) | Fixed 0% demo criteria seeding, added home_city/distance/target_cities/diplomas/fields questions and search filtering | `project/server/seed_data.py`<br>`project/server/criteria_service.py`<br>`project/server/search_bridge.py`<br>`project/client/js/i18n.js`<br>`project/client/js/app.js`<br>`project/tests/test_api.py` | - |
| **Agent 4** | **Na1 : Frontend App & User Flows** | ⚪ [EN ATTENTE] | `0` (0x) | En attente du lancement officiel (Samedi 09h30) | *Aucun* | - |
| **Agent 5** | **NA2 : AI Features & Prompt Engine** | ⚪ [EN ATTENTE] | `0` (0x) | En attente du lancement officiel (Samedi 09h30) | *Aucun* | - |
| **Agent 6** | **al1 : DevOps, QA, Seed & Demo** | ⚪ [EN ATTENTE] | `0` (0x) | En attente du lancement officiel (Samedi 09h30) | *Aucun* | - |
| **Agent 7** | **Rôle 7 : Realtime, WebSockets & Integrations** | ⚪ [EN ATTENTE] | `0` (0x) | En attente de mission | *Aucun* | - |
| **Agent 8** | **Rôle 8 : QA, Automated Tests & Security** | ⚪ [EN ATTENTE] | `0` (0x) | En attente de mission | *Aucun* | - |
| **Agent 9** | **Rôle 9 : Frontend Data Viz, Motion & UX Polish** | ⚪ [EN ATTENTE] | `0` (0x) | En attente de mission | *Aucun* | - |

---

## 📦 Ce que chaque Agent met à disposition des autres (Expose)


---
### 🛡️ Règle d'or pour les IAs :
1. **CONSULTER** ce fichier avant de coder.
2. **NE JAMAIS TOUCHER** aux fichiers listés dans la colonne *Fichiers Verrouillés* d'un autre agent.
3. **SIGNALER** immédiatement toute nouvelle tâche via `sync/agents/agent-X.json` ou `./sync.sh`.
