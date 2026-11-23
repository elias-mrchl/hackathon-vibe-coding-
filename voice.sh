#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# voice.sh — Tableau de bord vocal en temps réel des 6 agents (sans clé API)
# Usage :
#   ./voice.sh                   -> Rafraîchit le message dans le salon vocal
#   ./voice.sh <url_du_webhook>  -> Enregistre le webhook vocal dans .env et actualise
# -----------------------------------------------------------------------------

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

NEW_URL="$1"

if [ -n "$NEW_URL" ]; then
  echo "📡 Enregistrement du webhook vocal dans .env..."
  if [ -f ".env" ]; then
    if grep -q "^DISCORD_VOICE_WEBHOOK_URL=" .env; then
      sed -i "s|^DISCORD_VOICE_WEBHOOK_URL=.*|DISCORD_VOICE_WEBHOOK_URL=\"$NEW_URL\"|" .env
    else
      echo "DISCORD_VOICE_WEBHOOK_URL=\"$NEW_URL\"" >> .env
    fi
  else
    echo "DISCORD_VOICE_WEBHOOK_URL=\"$NEW_URL\"" > .env
  fi
  export DISCORD_VOICE_WEBHOOK_URL="$NEW_URL"
  echo "✅ Webhook vocal enregistré avec succès !"
fi

# Charge .env si existant
if [ -f ".env" ]; then
  export $(grep -v '^#' .env | xargs)
fi

if [ -z "$DISCORD_VOICE_WEBHOOK_URL" ]; then
  echo "⚠️  Aucun webhook vocal configuré !"
  echo ""
  echo "Pour l'activer sans aucune clé API :"
  echo "1. Dans Discord, fais clic droit sur ton salon vocal -> 'Modifier le salon'"
  echo "2. Clique sur 'Intégrations' -> 'Webhooks' -> 'Nouveau Webhook'"
  echo "3. Copie l'URL du webhook et lance :"
  echo "   ./voice.sh https://discord.com/api/webhooks/..."
  echo ""
  exit 1
fi

python3 sync/sync_engine.py voice
