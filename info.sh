#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# info.sh — Publie ou rafraîchit le Centre de Commande & Cheat Sheet sur Discord
# Usage: ./info.sh
# -----------------------------------------------------------------------------

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

# Charge les variables d'environnement si .env existe
if [ -f ".env" ]; then
  export $(grep -v '^#' .env | xargs)
fi

python3 scripts/publish_info.py
