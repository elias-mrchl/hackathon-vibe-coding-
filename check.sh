#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# check.sh — Lance le diagnostic complet de la machine et l'envoie sur Discord
# Usage: ./check.sh
# -----------------------------------------------------------------------------

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
python3 "$SCRIPT_DIR/scripts/diagnostic.py"
