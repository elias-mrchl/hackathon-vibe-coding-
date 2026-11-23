# 💻 PROTOCOLE MULTI-PC — SYNCHRONISATION ENTRE LES 6 ORDINATEURS

> **Contexte** : 6 personnes, 6 ordinateurs différents, 6 IAs locales (Cursor, Antigravity, Claude Code, Windsurf...).  
> **Défi** : Comment faire pour que l'IA de l'ordinateur de Bob sache instantanément ce que fait l'IA sur l'ordinateur d'Alice ?

---

## ⚡ Les 3 Canaux de Synchronisation Disponibles

Vous avez **3 couches de communication** qui fonctionnent ensemble sans friction :

```
┌────────────────────────────────────────────────────────┐
│            CANAL 1 : GIT AUTO-SYNC (Par défaut)        │
│    Chaque PC synchronise son fichier sync/agent-X.json │
│             ZÉRO conflit, ZÉRO serveur tiers           │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│      CANAL 2 : DISCORD WEBHOOK (Optionnel & Recommandé)│
│  L'IA de chaque PC notifie le channel Discord d'équipe │
│       « 🟡 Agent 3 bosse sur : Hero Banner »           │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│         CANAL 3 : TERMINAL LIVE BOARD (Instantané)     │
│   Taper ./sync.sh sur n'importe quel PC pour voir tout │
└────────────────────────────────────────────────────────┘
```

---

## 1️⃣ Canal 1 : Git Auto-Sync (100% Automatique, 0 Configuration)

Chaque membre de l'équipe possède son fichier d'état individuel :
- PC 1 (Lead) ➔ `sync/agents/agent-1.json`
- PC 2 (Backend) ➔ `sync/agents/agent-2.json`
- PC 3 (Frontend UI) ➔ `sync/agents/agent-3.json`
- PC 4 (Frontend App) ➔ `sync/agents/agent-4.json`
- PC 5 (AI Engine) ➔ `sync/agents/agent-5.json`
- PC 6 (DevOps / Demo) ➔ `sync/agents/agent-6.json`

### Pourquoi c'est magique avec Git ?
Dans Git, un conflit n'arrive **QUE** si deux personnes modifient le même fichier en même temps.  
Comme chaque PC modifie **strictement son propre fichier JSON**, Git peut synchroniser les 6 machines en continu **sans jamais générer de conflit de merge**.

Quand une IA ou un dev lance :
```bash
./sync.sh work 3 "Composant Modal" "client/src/components/ui/Modal.tsx"
```
Le script :
1. Écrit la modification dans `sync/agents/agent-3.json`.
2. Commit et push immédiatement ce fichier sur le repo partagé GitHub.
3. Quand un autre PC lance `./sync.sh` ou que son IA démarre, le dossier `sync/` est automatiquement mis à jour.

---

## 2️⃣ Canal 2 : Le Webhook Discord (Le "Game Changer" en Hackathon)

Chaque équipe de hackathon a un channel Discord ou Slack pour discuter. Vous pouvez y brancher les 6 IAs en 30 secondes chrono !

### Configuration (à faire par chacun sur son PC) :
1. Dans votre serveur Discord d'équipe : faites **Paramètres du salon > Intégrations > Webhooks > Nouveau Webhook**.
2. Copiez l'URL du Webhook.
3. Sur chaque PC, ajoutez cette ligne dans le fichier `.env` :
   ```env
   DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/123456789/votre_cle_secrete"
   ```

### Ce qui se passe en live :
Dès qu'une IA ou un développeur lance une tâche, un message pop dans votre Discord d'équipe :
- `🟡 Agent 2 (Backend) : Création route /api/story [Fichiers : server/api/story.ts]`
- `🟢 Agent 1 (Architect) : Schéma Prisma et Contrats publiés [Fichiers : contracts/story.ts]`
- `🔴 Agent 4 (Frontend) : Bloqué, en attente des composants de l'Agent 3`

Tout le monde voit en temps réel ce qui se passe, sur son PC comme sur son smartphone, sans avoir à s'interrompre !

---

## 3️⃣ Canal 3 : Le Terminal Live Board sur chaque PC

À tout moment, n'importe quel membre peut taper dans son terminal :
```bash
./sync.sh
```
Le script fait un pull rapide et affiche l'état actuel des 6 machines :

```
==============================================================================
 📡 VIBE CODING ARENA II — LIVE BOARD DES 6 IAs
==============================================================================
[1] Lead Architect & Shared Contracts   🟢 [TERMINÉ]
    🎯 Tâche : Schéma Prisma et contrats API publiés
    🔒 Fichiers : contracts/example-feature.ts, prisma/schema.prisma
------------------------------------------------------------------------------
[2] Backend Core & API Engine           🟡 [EN COURS]
    🎯 Tâche : Implémentation route POST /api/generate
    🔒 Fichiers : server/api/generate.ts
    ⏳ Attend   : Rien
------------------------------------------------------------------------------
[3] Frontend UI / Design System & Shell 🟡 [EN COURS]
    🎯 Tâche : Composants Button, Card et Badge
    🔒 Fichiers : client/src/components/ui/
------------------------------------------------------------------------------
[4] Frontend App & User Flows           ⚪ [EN ATTENTE]
    🎯 Tâche : Attente des composants de l'Agent 3
------------------------------------------------------------------------------
[5] AI Features & Prompt Engine         🟡 [EN COURS]
    🎯 Tâche : Pipeline Gemini 2.5 Flash avec sortie JSON structurée
    🔒 Fichiers : server/ai/prompts/generator.ts
------------------------------------------------------------------------------
[6] DevOps, QA, Seed & Demo             🟢 [TERMINÉ]
    🎯 Tâche : Déploiement Vercel opérationnel (URL de staging prête)
==============================================================================
```

---

## 🚀 Résumé pour chaque coéquipier le jour J

Quand chacun ouvre son PC le samedi matin à EuraTechnologies :
1. `git clone <repo>`
2. `./setup_agent.sh <son_numéro_de_rôle>` (ex: `./setup_agent.sh 3`)
3. Remplir le `.env` avec les clés d'API et le webhook Discord.
4. L'IA de chacun est bridée, sait quoi faire, et informe les autres en continu !
