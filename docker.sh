#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# docker.sh — Lance l'ensemble de la stack (Frontend + Backend) avec Docker
# Usage: ./docker.sh [up|down|logs|status|build]
# -----------------------------------------------------------------------------

set -e

CMD=${1:-"up"}

case "$CMD" in
  up|start)
    echo "🐳 [DOCKER] Démarrage de l'application (Frontend + Backend)..."
    docker compose up -d --build
    echo ""
    echo "✅ Application démarrée avec succès dans Docker !"
    echo "👉 Frontend (Client Vite) : http://localhost:3005"
    echo "👉 Backend  (API Server)  : http://localhost:5000"
    echo "👉 Healthcheck API        : http://localhost:5000/health"
    echo ""
    echo "💡 Astuce : Tape './docker.sh logs' pour voir les logs en direct."
    ;;

  down|stop)
    echo "🛑 [DOCKER] Arrêt des conteneurs..."
    docker compose down
    echo "✅ Tous les conteneurs ont été arrêtés."
    ;;

  logs)
    docker compose logs -f
    ;;

  status|ps)
    docker compose ps
    ;;

  build)
    echo "🔨 [DOCKER] Reconstruction des images..."
    docker compose build --no-cache
    ;;

  restart)
    echo "🔄 [DOCKER] Redémarrage..."
    docker compose down
    docker compose up -d
    echo "✅ Redémarré."
    ;;

  help|*)
    echo "Usage: ./docker.sh [up|down|logs|status|build|restart]"
    echo ""
    echo "Commandes :"
    echo "  ./docker.sh up      -> Démarre l'application en arrière-plan (par défaut)"
    echo "  ./docker.sh down    -> Arrête les conteneurs"
    echo "  ./docker.sh logs    -> Affiche les logs en direct"
    echo "  ./docker.sh status  -> Affiche l'état des conteneurs"
    echo "  ./docker.sh restart -> Redémarre la stack"
    ;;
esac
