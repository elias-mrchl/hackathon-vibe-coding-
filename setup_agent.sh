#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# setup_agent.sh — Configure l'environnement IA d'un membre de l'équipe (1 à 6)
# Usage: ./setup_agent.sh <1-6>
# Exemple: ./setup_agent.sh 3
# -----------------------------------------------------------------------------

set -e

ROLE=$1

if [ -z "$ROLE" ] || [ "$ROLE" -lt 1 ] || [ "$ROLE" -gt 6 ]; then
  echo "❌ Erreur : Tu dois spécifier un numéro de rôle entre 1 et 6."
  echo ""
  echo "Rôles disponibles :"
  echo "  1 : Lead Architect & Shared Contracts"
  echo "  2 : Backend Core & API Engine"
  echo "  3 : Frontend UI / Design System & Shell"
  echo "  4 : Frontend App & User Flows"
  echo "  5 : AI Features & Prompt Engine"
  echo "  6 : DevOps, QA, Seed & Demo"
  echo ""
  echo "Usage: ./setup_agent.sh <1-6>"
  exit 1
fi

ROLE_FILES=(
  "01-lead-architect.md"
  "02-backend-core.md"
  "03-frontend-ui-designer.md"
  "04-frontend-app-flows.md"
  "05-ai-features-engine.md"
  "06-devops-qa-demo.md"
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
# RÈGLES DE COLLABORATION MULTI-AGENTS (HACKATHON VIBECODING)
Tu es l'IA de la PERSONNE $ROLE dans une équipe de 6 personnes.
Ton fichier de synchronisation dédié est : sync/agents/agent-$ROLE.json

🚨 PROTOCOLE DE SYNCHRONISATION OBLIGATOIRE ENTRE LES 6 IAs :
1. AVANT DE COMMENCER TOUTE TÂCHE :
   - Lis TOUJOURS le tableau de bord partagé : sync/LIVE_BOARD.md (ou les fichiers dans sync/agents/)
   - Vérifie ce que font tes 5 collègues IAs.
   - Si un fichier est déjà en cours de modification par un autre agent dans sa liste "files_touched", TU NE DOIS PAS Y TOUCHER.
2. DÈS QUE TU COMMENCES UNE TÂCHE :
   - Mets à jour ton statut dans ton fichier "sync/agents/agent-$ROLE.json" (ou lance : ./sync.sh work $ROLE "Description" "fichiers_modifiés")
   - Passe ton status à "IN_PROGRESS" et liste les fichiers que tu vas modifier.
3. QUAND TU TERMINES UNE TÂCHE :
   - Passe ton status à "DONE" ou "IDLE" dans ton fichier "sync/agents/agent-$ROLE.json" (ou lance : ./sync.sh done $ROLE "Description du livrable")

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

echo ""
echo "✅ Configuration terminée avec succès !"
echo "👉 Fichiers générés localement :"
echo "   - .cursorrules (pour Cursor)"
echo "   - CLAUDE.md (pour Claude Code / Antigravity)"
echo "   - .windsurfrules (pour Windsurf)"
echo ""
echo "⚠️  RAPPEL IMPORTANT :"
echo "1. Crée ta branche Git dédiée : git checkout -b feat/role-$ROLE"
echo "2. Ne commite pas .cursorrules / CLAUDE.md sur la branche main (ils sont dans le .gitignore)"
echo "3. Let's vibe! 🔥"
