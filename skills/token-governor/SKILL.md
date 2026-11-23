---
name: token-governor
description: Système adaptatif de gouvernance de tokens et de raisonnement IA pour la Vibe Coding Arena II. Permet de basculer instantanément les IAs (Cursor, Claude, Windsurf, Antigravity) et le backend applicatif entre le mode Économie Maximale (ECO / Frugal) et le mode Raisonnement Profond (TURBO / Max IQ).
---

# 🎛️ Token Governor — Skill Guide & Stratégie Adaptative

> **Objectif** : Maximiser la vitesse et économiser jusqu'à 85% de tokens sur les tâches simples (CSS, mocks, typos), tout en libérant 100% de la puissance de réflexion (Thinking étendu, vérification exhaustive) sur les tâches critiques (architecture, contrats, debug complexe).

---

## ⚡ Pourquoi ce Skill est Crucial en Hackathon 32h ?

1. **Le Piège du Mode "Tout à Fond"** :
   - Si les 6 membres de l'équipe sollicitent des modèles lourds (Claude 3.7 Sonnet Thinking, Gemini 2.5 Pro) pour aligner un bouton CSS ou ajouter un champ `id: string`, les quotas de requêtes rapides (Fast Requests Cursor / Rate limits API) s'épuisent avant le milieu de la nuit (3h du matin).
2. **Le Piège du Mode "Trop Léger"** :
   - Si un développeur utilise un modèle léger sans réflexion pour concevoir l'architecture de la base de données ou résoudre un bug d'authentification asynchrone, l'IA hallucine et crée des conflits multi-agents dévastateurs.

---

## 🚀 1. Utilisation Immédiate (Côté Développeur & IDE)

À la racine du projet, n'importe quel développeur peut changer le comportement de son IA en 1 seconde :

```bash
# 🍃 Passer en mode Économie Maximale (Fast & Frugal) :
./mode.sh eco

# 🧠 Passer en mode Raisonnement Profond (Max IQ / Deep Thinking) :
./mode.sh turbo

# ⚖️ Revenir au mode standard équilibré :
./mode.sh balanced

# 📊 Voir le mode actif et les recommandations :
./mode.sh status
```

Le script modifie automatiquement les fichiers de directives locales ([.cursorrules](file:///home/elias/perso/ia/agent_hack/.cursorrules), [CLAUDE.md](file:///home/elias/perso/ia/agent_hack/CLAUDE.md), [.windsurfrules](file:///home/elias/perso/ia/agent_hack/.windsurfrules)).

---

## 🎯 2. Matrice Décisionnelle : Quel Mode Activer ?

| Tâche / Situation | Mode Recommandé | Modèle IDE Conseillé | Gain / Effet |
| :--- | :---: | :---: | :--- |
| **Ajustement CSS, Tailwind, Marges, Couleurs** | 🍃 `eco` | Claude Haiku / Gemini Flash-Lite | Réponse en 1.5s, -85% tokens |
| **Ajout de props / Typo / Renommage** | 🍃 `eco` | Claude Haiku / Gemini Flash-Lite | Aucun blabla, modification chirurgicale |
| **Génération de mock statique ou JSON** | 🍃 `eco` | Claude Haiku / Gemini Flash-Lite | Direct au but |
| **Conception Architecture & BDD (Rôle 1)** | 🧠 `turbo` | Claude 3.7 Sonnet Thinking / Gemini Pro | Raisonnement exhaustif, zéro conflit |
| **Contrats Partagés (`contracts/index.ts`)** | 🧠 `turbo` | Claude 3.7 Sonnet Thinking / Gemini Pro | Typage TypeScript strict et sans faille |
| **Debug Bug Vicieux (Crash, Race Condition)** | 🧠 `turbo` | Claude 3.7 Sonnet Thinking / Gemini Pro | Analyse de cause racine pas-à-pas |
| **Scénario de Pitch & Battle 1v1 (Rôle 6)** | 🧠 `turbo` | Claude 3.7 Sonnet / Gemini Pro | Storytelling percutant pour le jury |
| **Développement de fonctionnalité courante** | ⚖️ `balanced` | Modèle standard habituel | Équilibre cadence / qualité |

---

## 🧩 3. Utilisation Côté Application (Pour l'Agent 5 - AI Engine)

L'application elle-même intègre le gouverneur dans [project/server/src/ai/tokenGovernor.ts](file:///home/elias/perso/ia/agent_hack/project/server/src/ai/tokenGovernor.ts) pour ne pas brûler les clés d'API en production :

```typescript
import { withTokenGuard, tokenTelemetry } from './ai/tokenGovernor';

// Exemple 1 : Tâche simple (Classification / Tagging) -> Mode ECO
const category = await withTokenGuard(
  userText,
  'eco', // gemini-2.5-flash-lite, 0 thinking, sortie max 512 tokens
  async (config, compressedPrompt) => {
    return await callGemini(config.model, compressedPrompt, { temperature: config.temperature });
  }
);

// Exemple 2 : Tâche complexe (Génération de plan d'action) -> Mode DEEP
const complexPlan = await withTokenGuard(
  detailedBrief,
  'deep', // gemini-2.5-pro avec thinkingBudget étendu
  async (config, compressedPrompt) => {
    return await callGemini(config.model, compressedPrompt, {
      temperature: config.temperature,
      thinkingBudget: config.thinkingBudget
    });
  }
);

// Consultation de la consommation de l'app en direct :
console.log(tokenTelemetry.getStats());
// { totalCalls: 12, totalTokens: 3840, estimatedCostUsd: 0.00045 }
```

---

## 💡 4. Règles d'Or pour Économiser les Tokens en Prompting

1. **Supprimer le Markdown Inutile dans les Payloads** :
   Les balises XML ou JSON brutes consomment 30% de tokens en moins que des explications en texte libre.
2. **Utiliser le `responseSchema` plutôt que d'expliquer le format en anglais** :
   Les SDK modernes (Gemini, OpenAI) supportent le typage de schéma strict, ce qui élimine les hallucinations de syntaxe sans nécessiter de long prompt.
3. **Lire avec `grep` avant de lire le fichier entier** :
   Au lieu de faire lire 500 lignes de code à l'IA pour trouver où est déclarée une interface, faites un `grep -n "interface User" project/contracts/index.ts` et ne lisez que les 15 lignes concernées.
