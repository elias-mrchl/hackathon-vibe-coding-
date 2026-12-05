#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# sync.sh — Gestionnaire de synchronisation en temps réel des 9 IAs
# Permet à chaque développeur / IA d'annoncer ce qu'il fait et de voir les autres
# -----------------------------------------------------------------------------

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PYTHON_EXEC="python3"

# Si aucun argument : affiche le Live Board
if [ $# -eq 0 ]; then
  $PYTHON_EXEC "$SCRIPT_DIR/sync/sync_engine.py" board
  exit 0
fi

CMD=$1

case "$CMD" in
  board|status|ls)
    $PYTHON_EXEC "$SCRIPT_DIR/sync/sync_engine.py" board
    ;;

  update)
    # Usage: ./sync.sh update <agent_id> <status> <task> [files] [needs]
    shift
    $PYTHON_EXEC "$SCRIPT_DIR/sync/sync_engine.py" update "$@"
    ;;

  work|start)
    # Raccourci pour l'agent courant si configuré
    # Usage: ./sync.sh work <agent_id> "<description de la tâche>" "[fichiers_séparés_par_virgule]"
    AGENT=$2
    TASK=$3
    FILES=$4
    NEEDS=$5
    if [ -z "$AGENT" ] || [ -z "$TASK" ]; then
      echo "❌ Usage: ./sync.sh work <numéro_agent_1-9> \"Description tâche\" [\"fichier1,fichier2\"] [\"besoins\"]"
      exit 1
    fi
    $PYTHON_EXEC "$SCRIPT_DIR/sync/sync_engine.py" update "$AGENT" "IN_PROGRESS" "$TASK" "$FILES" "$NEEDS"
    ;;

  watch)
    # Lance le watcher automatique en tâche de fond ou au premier plan
    AGENT=$2
    if [ -z "$AGENT" ]; then
      echo "❌ Usage: ./sync.sh watch <numéro_agent_1-9>"
      exit 1
    fi
    $PYTHON_EXEC "$SCRIPT_DIR/sync/auto_sync_watcher.py" "$AGENT"
    ;;

  done)
    # Usage: ./sync.sh done <agent_id> "<tâche terminée>"
    AGENT=$2
    TASK=${3:-"Tâche terminée, en attente de la suite"}
    if [ -z "$AGENT" ]; then
      echo "❌ Usage: ./sync.sh done <numéro_agent_1-9> [message]"
      exit 1
    fi
    $PYTHON_EXEC "$SCRIPT_DIR/sync/sync_engine.py" update "$AGENT" "DONE" "$TASK" "" ""
    ;;

  tokens)
    # Usage: ./sync.sh tokens [status | add <agent_id> <in> [out] [calls] | set <agent_id> <in> [out] [calls] | reset [agent_id]]
    shift
    $PYTHON_EXEC "$SCRIPT_DIR/sync/sync_engine.py" tokens "$@"
    ;;

  help|*)
    echo "📡 SYNCHRONISEUR D'AGENTS VIBE CODING"
    echo ""
    echo "Commandes disponibles :"
    echo "  ./sync.sh                     -> Affiche l'état des 9 IAs"
    echo "  ./sync.sh work 2 \"Route Auth\" \"server/api/auth.ts\""
    echo "                                -> Signale que l'Agent 2 travaille sur la route Auth"
    echo "  ./sync.sh done 2              -> Marque l'Agent 2 comme terminé"
    echo "  ./sync.sh tokens              -> Affiche le compteur global de tokens des 9 IAs"
    echo "  ./sync.sh tokens add 2 1200 350 -> Ajoute des tokens (in/out) à l'Agent 2"
    echo "  ./sync.sh tokens reset [id]   -> Réinitialise les tokens (d'un agent ou des 9 IAs)"
    echo "  ./sync.sh board               -> Recompile le fichier markdown sync/LIVE_BOARD.md"
    echo ""
    ;;
esac
