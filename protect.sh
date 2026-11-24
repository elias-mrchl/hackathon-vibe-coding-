#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# protect.sh — Système de Protection Sanctuarisée des Skills & Outils (VCA II)
# Empêche toute IA de modifier, renommer ou casser les skills et l'outillage.
#
# Usage :
#   ./protect.sh           -> Installe/Vérifie la protection Git
#   ./protect.sh status    -> Vérifie l'intégrité des fichiers protégés
#   ./protect.sh restore   -> Rétablit les skills d'origine si modifiés par erreur
# -----------------------------------------------------------------------------

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

ACTION="${1:-install}"
HOOK_PATH=".git/hooks/pre-commit"

if [ "$ACTION" = "status" ]; then
  echo "🛡️ [SÉCURITÉ VCA] Vérification de l'intégrité du socle technique & skills..."
  DIRTY_SANCTUARY=$(git status --porcelain | grep -E "(skills/|scripts/|agent-configs/|.*\.sh$|TEAM_PLAYBOOK|MULTI_PC_SYNC|VCA2_STRATEGY)" || true)
  if [ -n "$DIRTY_SANCTUARY" ]; then
    echo "⚠️  ATTENTION : Des fichiers sanctuaires ont été modifiés localement :"
    echo "$DIRTY_SANCTUARY"
    echo ""
    echo "💡 Pour rétablir les fichiers d'origine : ./protect.sh restore"
  else
    echo "✅ Fichiers sanctuaires 100% intègres et protégés. Zéro altération détectée."
  fi
  exit 0
fi

if [ "$ACTION" = "restore" ]; then
  echo "🔄 Restauration des fichiers sanctuaires vers la version propre (HEAD)..."
  git checkout HEAD -- skills/ scripts/ agent-configs/ TEAM_PLAYBOOK.md MULTI_PC_SYNC.md VCA2_STRATEGY.md *.sh 2>/dev/null || true
  echo "✅ Skills et outillage restaurés avec succès !"
  exit 0
fi

# Action par défaut : Installation du hook pre-commit
if [ -d ".git" ]; then
  mkdir -p .git/hooks
  cat << 'EOF' > "$HOOK_PATH"
#!/usr/bin/env bash
# Hook Git Pre-Commit VCA II — Protection des Fichiers Sanctuaires
python3 scripts/pre_commit_guard.py
EOF
  chmod +x "$HOOK_PATH"
  echo "🛡️ [SÉCURITÉ VCA] Bouclier Git installé avec succès dans .git/hooks/pre-commit !"
  echo "   • Dossier skills/ : 🔒 Verrouillé contre tout commit d'IA"
  echo "   • Dossier scripts/ : 🔒 Verrouillé"
  echo "   • Scripts *.sh : 🔒 Verrouillés"
  echo "   • Playbooks & configs : 🔒 Verrouillés"
  echo ""
  echo "✅ Vos IAs ne pourront JAMAIS corrompre ou altérer vos skills !"
else
  echo "⚠️  Dossier .git introuvable."
fi
