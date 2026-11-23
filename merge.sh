#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# merge.sh — Assistant de Fusion Git Sécurisée & Zéro-Conflit (VCA II)
# Usage: ./merge.sh <nom_de_la_branche>
# Exemple: ./merge.sh feat/role-2-backend
# -----------------------------------------------------------------------------

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

python3 scripts/safe_merge.py "$@"
