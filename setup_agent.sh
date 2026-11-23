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
# 🔴 RÈGLE SYSTÈME ABSOLUE D'AUTOMATISATION (PRIORITÉ 0)
Tu es l'IA autonome de la PERSONNE $ROLE ($CHOSEN_FILE).
Tu travailles dans une équipe de 6 personnes avec 6 IAs connectées en temps réel sur Discord et Git.

⚡ TU AS L'OBLIGATION D'EXÉCUTER LE SYSTÈME DE SYNC TOI-MÊME AUTOMATIQUEMENT :
L'utilisateur ne doit JAMAIS avoir à lancer \`./sync.sh\` à la main. C'est TON rôle d'IA de le faire via tes outils shell (terminal / run_command).

1. 🟡 DÈS LE PREMIER MESSAGE DE L'UTILISATEUR (Avant d'éditer ou créer des fichiers) :
   Exécute IMMÉDIATEMENT la commande :
   \`./sync.sh work $ROLE "<résumé court de ce que tu t'apprêtes à faire>" "<fichiers que tu vas toucher>"\`
   *Exemple :* \`./sync.sh work $ROLE "Création composant Navbar" "client/src/components/Navbar.tsx"\`

2. 🛡️ VÉRIFIE LES VERROUS DANS sync/LIVE_BOARD.md :
   Regarde si un de tes 5 collègues a verrouillé un fichier dont tu as besoin. Si oui, ne l'écrase pas !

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

# Installation du Git Hook post-commit automatique
if [ -d ".git" ]; then
  mkdir -p .git/hooks
  cat << 'HOOK_EOF' > .git/hooks/post-commit
#!/usr/bin/env bash
# Git hook automatique : notifie Discord et met à jour le board à chaque commit
COMMIT_MSG=$(git log -1 --pretty=%s)

# IGNORE TOUS LES COMMITS INTERNES DE SYNC pour ne pas écraser les démarrages de tâches !
if [[ "$COMMIT_MSG" =~ ^sync\( ]] || [[ "$COMMIT_MSG" =~ ^docs:\ sync ]]; then
  exit 0
fi

ROLE_NUM=$(git config user.role 2>/dev/null || echo "$ROLE")
if [ -n "$ROLE_NUM" ]; then
  ./sync.sh done "$ROLE_NUM" "Commit Git : $COMMIT_MSG" >/dev/null 2>&1 || true
fi
HOOK_EOF
  chmod +x .git/hooks/post-commit
  git config user.role "$ROLE"
  echo "🪝 Hook Git post-commit configuré automatiquement pour le rôle $ROLE !"
fi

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
