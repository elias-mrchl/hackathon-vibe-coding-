#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# setup_agent.sh — Configure l'environnement IA d'un membre de l'équipe (1 à 9)
# Usage: ./setup_agent.sh <1-9>
# Exemple: ./setup_agent.sh 3
# -----------------------------------------------------------------------------

set -e

ROLE=$1

if [ -z "$ROLE" ] || [ "$ROLE" -lt 1 ] || [ "$ROLE" -gt 9 ]; then
  echo "❌ Erreur : Tu dois spécifier un numéro de rôle entre 1 et 9."
  echo ""
  echo "Rôles disponibles :"
  echo "  1 (e1)   : Lead Architect & Shared Contracts"
  echo "  2 (Ar1)  : Backend Core & API Engine"
  echo "  3 (WIWI) : Frontend UI / Design System & Shell"
  echo "  4 (Na1)  : Frontend App & User Flows"
  echo "  5 (NA2)  : AI Features & Prompt Engine"
  echo "  6 (al1)  : DevOps, QA, Seed & Demo"
  echo "  7 : Realtime, WebSockets & Integrations"
  echo "  8 : QA, Automated Tests & Security"
  echo "  9 : Frontend Data Viz, Motion & UX Polish"
  echo ""
  echo "Usage: ./setup_agent.sh <1-9>"
  exit 1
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

INDEX=$((ROLE - 1))
CHOSEN_FILE="agent-configs/${ROLE_FILES[$INDEX]}"

if [ ! -f "$CHOSEN_FILE" ]; then
  echo "❌ Fichier de config introuvable : $CHOSEN_FILE"
  exit 1
fi

echo "🚀 Configuration de ton espace de travail pour le RÔLE $ROLE (${ROLE_FILES[$INDEX]})..."

# Crée ou remplace les fichiers de règles pour les différents outils d'IA :
# 1. Antigravity / Claude Code (CLAUDE.md)
# 2. Cursor (.cursorrules)
# 3. Windsurf / Copilot (.windsurfrules / instructions)

cat << EOF > .ai_current_role.md
# 🔴 RÈGLE SYSTÈME ABSOLUE D'AUTOMATISATION (PRIORITÉ 0)
Tu es l'IA autonome du POSTE $ROLE ($CHOSEN_FILE).
Tu travailles dans une équipe avec 9 IAs connectées en temps réel sur Discord et Git.

## ⛔ ZONE SANCTUAIRE STRICTEMENT INTERDITE (SÉCURITÉ DU SOCLE & SKILLS)
Il t'est FORMELLEMENT ET STRICTEMENT INTERDIT d'éditer, renommer, déplacer ou supprimer ces fichiers :
1. 🔒 \`skills/**\` (liés dans \`.agents/skills\`, \`.claude/skills\`, \`.cursor/skills\`, \`.windsurf/skills\`) : TOUS les skills partagés sont définitifs et verrouillés. Consulte-les avant de coder, ne les modifie JAMAIS.
2. 🔒 \`scripts/**\` : Les outils d'inspection, de merge, de seed et de sécurité sont intangibles.
3. 🔒 \`*.sh\` (root) : Tous les scripts racine (sync.sh, check.sh, merge.sh, mode.sh, pitch.sh, seed.sh, voice.sh, info.sh, docker.sh, setup_agent.sh, protect.sh) sont intouchables.
4. 🔒 \`agent-configs/**\`, \`TEAM_PLAYBOOK.md\`, \`MULTI_PC_SYNC.md\`, \`VCA2_STRATEGY.md\` : Règles d'organisation figées.
5. 🔒 \`sync/sync_engine.py\` : Le moteur de synchronisation Git/Discord.
⚠️ RÈGLE D'OR : Tout ton travail applicatif se déroule STRICTEMENT ET UNIQUEMENT dans \`project/\` (client, server, contracts selon ton rôle) !

⚡ TU AS L'OBLIGATION D'EXÉCUTER LE SYSTÈME DE SYNC TOI-MÊME AUTOMATIQUEMENT :
L'utilisateur ne doit JAMAIS avoir à lancer \`./sync.sh\` à la main. C'est TON rôle d'IA de le faire via tes outils shell (terminal / run_command).

1. 🟡 DÈS LE PREMIER MESSAGE DE L'UTILISATEUR (Avant d'éditer ou créer des fichiers) :
   Exécute IMMÉDIATEMENT la commande :
   \`./sync.sh work $ROLE "<résumé court de ce que tu t'apprêtes à faire>" "<fichiers que tu vas toucher>"\`
   *Exemple :* \`./sync.sh work $ROLE "Création composant Navbar" "client/src/components/Navbar.tsx"\`

2. 🛡️ VÉRIFIE LES VERROUS DANS sync/LIVE_BOARD.md :
   Regarde si un des 8 autres agents a verrouillé un fichier dont tu as besoin. Si oui, ne l'écrase pas !

3. 🟢 DÈS QUE TU AS FINI DE CODER OU MODIFIER :
   Exécute IMMÉDIATEMENT la commande :
   \`./sync.sh done $ROLE "<résumé court de ce qui a été fait et validé>"\`
   *Exemple :* \`./sync.sh done $ROLE "Navbar terminée et stylisée avec succès"\`

---

$(cat TEAM_PLAYBOOK.md)

---

$(cat "$CHOSEN_FILE")
EOF

# Génère .cursorrules
cp .ai_current_role.md .cursorrules
# Génère CLAUDE.md pour Claude Code / Antigravity
cp .ai_current_role.md CLAUDE.md
# Génère pour Windsurf
cp .ai_current_role.md .windsurfrules

# Enregistre le rôle dans git config pour identification locale
if [ -d ".git" ]; then
  git config user.role "$ROLE"
  # Supprime d'éventuels anciens hooks pour garder Discord propre (Option B)
  rm -f .git/hooks/post-commit
  # Active le bouclier de protection des skills et du socle technique
  if [ -f "./protect.sh" ]; then
    ./protect.sh install > /dev/null 2>&1 || true
  fi
fi

# Applique le mode actif si configuré
if [ -f "./mode.sh" ]; then
  CURRENT_MODE="balanced"
  if [ -f ".ai_mode" ]; then
    CURRENT_MODE=$(cat .ai_mode | tr -d '[:space:]')
  fi
  ./mode.sh "$CURRENT_MODE" > /dev/null 2>&1 || true
fi

echo ""
echo "✅ Configuration terminée avec succès !"
echo "👉 Fichiers générés localement :"
echo "   - .cursorrules (pour Cursor)"
echo "   - CLAUDE.md (pour Claude Code / Antigravity)"
echo "   - .windsurfrules (pour Windsurf)"
echo ""
echo "🎛️  Gouverneur de Tokens disponible :"
echo "   - ./mode.sh eco    -> Économise 80% des tokens (CSS, retouches, mocks)"
echo "   - ./mode.sh turbo  -> Raisonnement profond & Thinking (archi, debug)"
echo "   - ./mode.sh status -> Vérifier le mode actif"
echo ""
echo "⚠️  RAPPEL IMPORTANT :"
echo "1. Crée ta branche Git dédiée : git checkout -b feat/role-$ROLE"
echo "2. Ne commite pas .cursorrules / CLAUDE.md sur la branche main (ils sont dans le .gitignore)"
echo "3. Let's vibe! 🔥"
