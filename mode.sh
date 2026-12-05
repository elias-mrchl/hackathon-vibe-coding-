#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# mode.sh — Sélecteur Dynamique d'Économie & de Puissance des Tokens (VCA II)
# Permet de basculer instantanément les IAs (Cursor, Claude Code, Antigravity, Windsurf)
# entre le mode Économie Maximale (ECO) et le mode Raisonnement Profond (TURBO).
#
# Usage :
#   ./mode.sh eco       -> Mode Frugal & Rapide (économise 75-85% des tokens)
#   ./mode.sh turbo     -> Mode Raisonnement Profond & Max IQ (Thinking / Deep Plan)
#   ./mode.sh balanced  -> Mode Standard Équilibré
#   ./mode.sh status    -> Affiche le mode actif actuel
# -----------------------------------------------------------------------------

set -e

MODE_ARG="$1"
STATE_FILE=".ai_mode"

# Récupération du rôle actuel (par git config ou rôle 1 par défaut)
CURRENT_ROLE=$(git config user.role 2>/dev/null || true)
if [ -z "$CURRENT_ROLE" ] || [ "$CURRENT_ROLE" -lt 1 ] || [ "$CURRENT_ROLE" -gt 9 ]; then
  CURRENT_ROLE=1
fi

ROLE_FILES=(
  "01-lead-architect.md"
  "02-backend-core.md"
  "03-frontend-ui-designer.md"
  "04-frontend-app-flows.md"
  "05-ai-features-engine.md"
  "06-devops-qa-demo.md"
  "07-realtime-integrations.md"
  "08-qa-security-tests.md"
  "09-frontend-viz-polish.md"
)
INDEX=$((CURRENT_ROLE - 1))
ROLE_CONFIG="agent-configs/${ROLE_FILES[$INDEX]}"

# Détection du mode actuel
CURRENT_MODE="balanced"
if [ -f "$STATE_FILE" ]; then
  CURRENT_MODE=$(cat "$STATE_FILE" | tr -d '[:space:]')
fi

# Affichage du statut si demandé ou sans argument
if [ "$MODE_ARG" = "status" ] || [ -z "$MODE_ARG" ]; then
  echo "============================================================================"
  echo " 🎛️  VCA II • GOUVERNEUR ADAPTATIF DE TOKENS & RAISONNEMENT"
  echo "============================================================================"
  echo "👤 Rôle Actif : Rôle $CURRENT_ROLE (${ROLE_FILES[$INDEX]})"
  if [ "$CURRENT_MODE" = "eco" ]; then
    echo "⚡ Mode Actuel : 🍃 ECO (Économie Maximale / Fast & Frugal)"
    echo "   • Consommation : ~15-25% des tokens normaux (-80%)"
    echo "   • Latence       : Ultra-rapide (< 2s)"
    echo "   • Idéal pour   : CSS, retouches UI, mocks, renommages, petites fonctions"
    echo "   • Modèle IDE   : Claude 3.5 Haiku / Gemini 2.5 Flash Lite / GPT-4o-mini"
  elif [ "$CURRENT_MODE" = "turbo" ] || [ "$CURRENT_MODE" = "beast" ]; then
    echo "⚡ Mode Actuel : 🧠 TURBO / BEAST (Raisonnement Profond / Max IQ)"
    echo "   • Consommation : Élevée (Thinking Tokens étendus)"
    echo "   • Précision    : 100% stricte, anticipation des cas limites et régressions"
    echo "   • Idéal pour   : Architecture, contrats partagés, debug complexe, sécurité"
    echo "   • Modèle IDE   : Claude 3.7 Sonnet Thinking / Gemini 2.5 Pro / o3-mini"
  else
    echo "⚡ Mode Actuel : ⚖️ BALANCED (Équilibré Standard)"
    echo "   • Consommation : Normale"
    echo "   • Idéal pour   : Développement courant"
  fi
  echo "============================================================================"
  echo "Pour changer de mode :"
  echo "  ./mode.sh eco       -> Activer l'économie maximale"
  echo "  ./mode.sh turbo     -> Activer le raisonnement profond"
  echo "  ./mode.sh balanced  -> Revenir au mode standard"
  echo "============================================================================"
  exit 0
fi

# Validation de l'argument
TARGET_MODE=""
case "$MODE_ARG" in
  eco|frugal|fast|save)
    TARGET_MODE="eco"
    ;;
  turbo|beast|deep|max)
    TARGET_MODE="turbo"
    ;;
  balanced|default|normal)
    TARGET_MODE="balanced"
    ;;
  *)
    echo "❌ Mode inconnu : '$MODE_ARG'"
    echo "Usage: ./mode.sh [eco | turbo | balanced | status]"
    exit 1
    ;;
esac

echo "$TARGET_MODE" > "$STATE_FILE"

# Construction des directives spécifiques selon le mode
MODE_DIRECTIVE=""

if [ "$TARGET_MODE" = "eco" ]; then
  MODE_DIRECTIVE=$(cat << 'EOF'
## 🍃 DIRECTIVE SPÉCIALE : MODE ECO & ÉCONOMIE DE TOKENS (ACTIF)
⚠️ LE MODE ECO EST ACTIVÉ POUR CETTE SESSION : ÉCONOMISE LES CRÉDITS ET RÉDUIS LA LATENCE.
1. 🤐 ZÉRO BAVARDAGE : N'écris AUCUNE phrase de politesse, d'introduction ni de conclusion. Réponds DIRECTEMENT avec le code ou le diff.
2. 🎯 LECTURE CHIRURGICALE : N'inspecte JAMAIS des répertoires entiers ni des fichiers de plus de 100 lignes. Utilise grep ou des lectures ciblées (20-40 lignes max).
3. ✂️ ÉDITIONS ATOMIQUES : Ne réécris jamais un composant entier pour changer 2 lignes. Remplace uniquement les blocs ciblés.
4. ⚡ MINIMISE LA PENSÉE : Ne fais pas de longue chaîne de raisonnement pour des tâches évidentes (CSS, renommage, mock, typage simple).
5. 💡 MODÈLE CONSEILLÉ : Configure ton IDE sur un modèle ultra-rapide et économique (Claude Haiku, Gemini Flash-Lite, GPT-4o-mini).
EOF
)
elif [ "$TARGET_MODE" = "turbo" ]; then
  MODE_DIRECTIVE=$(cat << 'EOF'
## 🧠 DIRECTIVE SPÉCIALE : MODE TURBO & RAISONNEMENT PROFOND (ACTIF)
🔥 LE MODE TURBO EST ACTIVÉ : PRIORITÉ ABSOLUE À L'INTELLIGENCE, L'ARCHITECTURE ET LA FIABILITÉ.
1. 🧐 RAISONNEMENT EXHAUSTIF : Avant d'écrire du code, décompose le problème en profondeur et identifie les pièges cachés.
2. 🛡️ IMPACT MULTI-AGENTS : Vérifie que tes modifications ne brisent pas le territoire des 5 autres collègues (consulte sync/LIVE_BOARD.md et project/contracts/index.ts).
3. 🔍 CAS LIMITES & ROBUSTESSE :
   - Gestion stricte de tous les cas d'erreur (try/catch, réponses HTTP typées).
   - États UI obligatoires : loading, error, empty state.
   - Robustesse au plantage réseau : prévois systématiquement le fallback mock / offline.
4. 🧪 VÉRIFICATION SYSTÈME : Teste et valide la compilation TypeScript (tsc) et exécute ./check.sh avant de déclarer la tâche terminée.
5. 💡 MODÈLE CONSEILLÉ : Configure ton IDE sur le modèle le plus intelligent (Claude 3.7 Sonnet / Opus avec Thinking étendu, Gemini 2.5 Pro, OpenAI o3-mini).
EOF
)
else
  MODE_DIRECTIVE=$(cat << 'EOF'
## ⚖️ DIRECTIVE SPÉCIALE : MODE BALANCED (STANDARD ACTIF)
Mode de travail standard équilibrant rapidité d'exécution, clarté et rigueur technique.
EOF
)
fi

# Reconstitution complète des règles d'agent
cat << EOF > .ai_current_role.md
# 🔴 RÈGLE SYSTÈME ABSOLUE D'AUTOMATISATION (PRIORITÉ 0)
Tu es l'IA autonome du POSTE $CURRENT_ROLE ($ROLE_CONFIG).
Tu travailles dans une équipe avec 9 IAs connectées en temps réel sur Discord et Git.

## ⛔ ZONE SANCTUAIRE STRICTEMENT INTERDITE (SÉCURITÉ DU SOCLE & SKILLS)
Il t'est FORMELLEMENT ET STRICTEMENT INTERDIT d'éditer, renommer, déplacer ou supprimer ces fichiers :
1. 🔒 \`skills/**\` (liés dans \`.agents/skills\`, \`.claude/skills\`, \`.cursor/skills\`, \`.windsurf/skills\`) : TOUS les skills partagés sont définitifs et verrouillés. Consulte-les avant de coder, ne les modifie JAMAIS.
2. 🔒 \`scripts/**\` : Les outils d'inspection, de merge, de seed et de sécurité sont intangibles.
3. 🔒 \`*.sh\` (root) : Tous les scripts racine (sync.sh, check.sh, merge.sh, mode.sh, pitch.sh, seed.sh, voice.sh, info.sh, docker.sh, setup_agent.sh, protect.sh) sont intouchables.
4. 🔒 \`agent-configs/**\`, \`TEAM_PLAYBOOK.md\`, \`MULTI_PC_SYNC.md\`, \`VCA2_STRATEGY.md\` : Règles d'organisation figées.
5. 🔒 \`sync/sync_engine.py\` : Le moteur de synchronisation Git/Discord.
⚠️ RÈGLE D'OR : Tout ton travail applicatif se déroule STRICTEMENT ET UNIQUEMENT dans \`project/\` (client, server, contracts selon ton rôle) !

$MODE_DIRECTIVE

⚡ TU AS L'OBLIGATION D'EXÉCUTER LE SYSTÈME DE SYNC TOI-MÊME AUTOMATIQUEMENT :
L'utilisateur ne doit JAMAIS avoir à lancer \`./sync.sh\` à la main. C'est TON rôle d'IA de le faire via tes outils shell (terminal / run_command).

1. 🟡 DÈS LE PREMIER MESSAGE DE L'UTILISATEUR (Avant d'éditer ou créer des fichiers) :
   Exécute IMMÉDIATEMENT la commande :
   \`./sync.sh work $CURRENT_ROLE "<résumé court de ce que tu t'apprêtes à faire>" "<fichiers que tu vas toucher>"\`

2. 🛡️ VÉRIFIE LES VERROUS DANS sync/LIVE_BOARD.md :
   Regarde si un des 8 autres agents a verrouillé un fichier dont tu as besoin. Si oui, ne l'écrase pas !

3. 🟢 DÈS QUE TU AS FINI DE CODER OU MODIFIER :
   Exécute IMMÉDIATEMENT la commande :
   \`./sync.sh done $CURRENT_ROLE "<résumé court de ce qui a été fait et validé>"\`

---

$(cat TEAM_PLAYBOOK.md)

---

$(cat "$ROLE_CONFIG")
EOF

# Injection dans les configs IDE
cp .ai_current_role.md .cursorrules
cp .ai_current_role.md CLAUDE.md
cp .ai_current_role.md .windsurfrules

echo "============================================================================"
if [ "$TARGET_MODE" = "eco" ]; then
  echo "🍃 [MODE ECO ACTIVÉ] Règles injectées dans .cursorrules / CLAUDE.md / .windsurfrules"
  echo "👉 Économie de tokens : ~80% | Réponses ultra-concises | Lecture ciblée"
  echo "💡 Conseil : Bascule ton modèle IDE sur Claude Haiku ou Gemini Flash-Lite !"
elif [ "$TARGET_MODE" = "turbo" ]; then
  echo "🧠 [MODE TURBO ACTIVÉ] Règles injectées dans .cursorrules / CLAUDE.md / .windsurfrules"
  echo "👉 Puissance maximale : Thinking approfondi | Analyse d'impact | Zéro régression"
  echo "💡 Conseil : Active le modèle le plus puissant (Sonnet Thinking / Gemini Pro) !"
else
  echo "⚖️ [MODE BALANCED ACTIVÉ] Règles standard rétablies."
fi
echo "============================================================================"
