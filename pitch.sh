#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# pitch.sh — Lance le deck de présentation interactif VCA II (Format Battle 3:00)
# Usage: ./pitch.sh
# -----------------------------------------------------------------------------

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PITCH_FILE="$DIR/demo/pitch/index.html"

if [ ! -f "$PITCH_FILE" ]; then
  echo "❌ Fichier pitch introuvable : $PITCH_FILE"
  exit 1
fi

echo "🎤 [BATTLE PITCH 1v1] Lancement du support de présentation VCA II..."
echo "👉 Fichier : $PITCH_FILE"
echo ""
echo "Commandes claviers du Pitch Deck :"
echo "  • Espace        : Démarrer / Mettre en pause le chrono 3:00"
echo "  • Flèche Droite : Slide suivante"
echo "  • Flèche Gauche : Slide précédente"
echo "  • Touche P      : Afficher / Masquer le prompteur orateur"
echo ""

# Tente d'ouvrir le fichier dans le navigateur par défaut
if command -v xdg-open > /dev/null; then
  xdg-open "$PITCH_FILE" > /dev/null 2>&1 &
elif command -v open > /dev/null; then
  open "$PITCH_FILE"
elif command -v sensible-browser > /dev/null; then
  sensible-browser "$PITCH_FILE" > /dev/null 2>&1 &
else
  echo "💡 Ouvre manuellement ce lien dans Chrome/Brave :"
  echo "   file://$PITCH_FILE"
fi

echo "✅ Présentation prête ! Bon courage pour le duel 1v1 ! 🏆"
