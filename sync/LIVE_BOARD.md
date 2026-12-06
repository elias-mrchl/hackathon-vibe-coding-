# 📡 LIVE BOARD — ÉTAT EN TEMPS RÉEL DES 9 IAs
> Ce fichier est le tableau de bord partagé. Chaque IA le consulte AVANT d'écrire du code pour ne jamais écraser le travail d'une autre IA.
> **Dernière mise à jour** : `2026-12-06 03:43:55`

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
| **Agent 3** | **WIWI : Frontend UI / Design System & Shell** | 🟢 [TERMINÉ] | `0` (0x) | Mise en avant payante: emplacements Sponsorisé (résultats, explorer, tuteur IA) + offre et stats dans l'espace école, paiement simulé. Touché aussi server/ (sponsor_service.py, schema.sql, main.py, school_api.py) + tests/test_sponsor.py | `project/server/sponsor_service.py project/server/school_api.py project/server/db schema project/client/js/sponsor.js project/client/js/app.js project/client/js/school.js project/client/css/school.css project/client/index.html` | - |
| **Agent 4** | **Na1 : Frontend App & User Flows** | ⚪ [EN ATTENTE] | `0` (0x) | En attente du lancement officiel (Samedi 09h30) | *Aucun* | - |
| **Agent 5** | **NA2 : AI Features & Prompt Engine** | ⚪ [EN ATTENTE] | `0` (0x) | En attente du lancement officiel (Samedi 09h30) | *Aucun* | - |
| **Agent 6** | **al1 : DevOps, QA, Seed & Demo** | ⚪ [EN ATTENTE] | `0` (0x) | En attente du lancement officiel (Samedi 09h30) | *Aucun* | - |
| **Agent 7** | **GN2 : Gemini-N2 (branche Gemini-N2)** | 🟢 [TERMINÉ] | `0` (0x) | [GN2 / Gemini-N2] Centrage des icônes .icon-box (section Tout ce que propose UniSup + section Pourquoi c'est important) et alignement mobile des titres sur l'accueil + tests OK | *Aucun* | - |
| **Agent 8** | **Gemini-N1 : Frontend UX, DB & QA (branche Gemini-N1)** | 🟢 [TERMINÉ] | `0` (0x) | [Gemini-N1] Add dark/light mode (theme.css + theme.js) and complete right drawer (all pages + Settings: theme + 24 EU languages) | `project/client/index.html`<br>`project/client/css/base.css`<br>`project/client/css/theme.css`<br>`project/client/js/theme.js`<br>`project/client/js/i18n.js`<br>`project/client/js/app.js` | - |
| **Agent 9** | **CN1 : Claude (branche Claude-N1)** | ⚪ [EN ATTENTE] | `0` (0x) | Agent CN1 prêt. Travail poussé sur Claude-N1 puis fusionné sur main | *Aucun* | - |

---

## 📦 Ce que chaque Agent met à disposition des autres (Expose)

- **Agent 7 (GN2 : Gemini-N2 (branche Gemini-N2))** :
  - ✅ Centrage CSS propre des .icon-box (base.css) et titres mobiles .feat-item-row (mobile.css)
- **Agent 8 (Gemini-N1 : Frontend UX, DB & QA (branche Gemini-N1))** :
  - ✅ Custom fluid full-click language dropdown (#reg-lang, #lang-select)

---
### 🛡️ Règle d'or pour les IAs :
1. **CONSULTER** ce fichier avant de coder.
2. **NE JAMAIS TOUCHER** aux fichiers listés dans la colonne *Fichiers Verrouillés* d'un autre agent.
3. **SIGNALER** immédiatement toute nouvelle tâche via `sync/agents/agent-X.json` ou `./sync.sh`.
