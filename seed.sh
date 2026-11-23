#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# seed.sh — Lance Seed Data Forge pour générer des fausses données réalistes
# Usage: ./seed.sh [--users 10] [--preset saas]
# -----------------------------------------------------------------------------

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
python3 "$SCRIPT_DIR/scripts/seed_forge.py" "$@"
