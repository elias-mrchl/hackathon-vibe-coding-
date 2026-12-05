#!/usr/bin/env python3
"""
publish_info.py — Publie le Centre de Commande & Cheat Sheet complet
sur le salon Discord dédié aux infos et commandes de l'équipe VCA II.
"""

import os
import sys
import json
import urllib.request
from datetime import datetime, timezone

WEBHOOK_URL = (
    os.getenv("DISCORD_INFO_WEBHOOK_URL")
    or "https://discord.com/api/webhooks/1574459297151328417/mM7JitSoHIh8EIrhbzp4x5dacqDw_w979O5gbwzqlrohYYXbQFd1S9d9UP7tI98z9Alw"
)

def post_discord_message(payload: dict) -> bool:
    try:
        data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            WEBHOOK_URL,
            data=data,
            headers={
                "Content-Type": "application/json",
                "User-Agent": "VCA-Info-Publisher/1.0",
            },
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            return response.status in (200, 204)
    except Exception as e:
        print(f"❌ Erreur lors de l'envoi Discord : {e}", file=sys.stderr)
        return False

def build_payload():
    now_str = datetime.now(timezone.utc).strftime("%d/%m/%Y à %H:%M UTC")

    embed_header = {
        "title": "🏛️ CENTRE DE COMMANDE & INFOS OFFICIELLES — VCA II",
        "description": (
            "Bienvenue sur le salon de référence de l'équipe pour la **Vibe Coding Arena II** (EuraTechnologies).\n"
            "Retrouvez ici toutes les commandes indispensables, les règles du jury et les territoires de code."
        ),
        "color": 0x3b82f6,  # Bleu néon
        "fields": [
            {
                "name": "👥 Les 9 Rôles de l'Équipe",
                "value": (
                    "**1 — e1** : 📐 Lead Architect & Shared Contracts\n"
                    "**2 — Ar1** : ⚙️ Backend Core & API Engine\n"
                    "**3 — WIWI** : 🎨 Frontend UI / Design System & Shell\n"
                    "**4 — Na1** : 📱 Frontend App & User Flows\n"
                    "**5 — NA2** : 🧠 AI Features & Prompt Engine\n"
                    "**6 — al1** : 🚀 DevOps, QA, Seed & Demo Specialist\n"
                    "**Rôle 7** : ⚡ Realtime, WebSockets & Integrations\n"
                    "**Rôle 8** : 🛡️ QA, Automated Tests & Security\n"
                    "**Rôle 9** : ✨ Frontend Data Viz, Motion & UX Polish"
                ),
                "inline": False,
            },
            {
                "name": "⚡ Démarrage Rapide (Nouveau PC)",
                "value": (
                    "```bash\n"
                    "git clone git@github.com:elias-mrchl/hackathon-vibe-coding-.git\n"
                    "cd hackathon-vibe-coding-\n"
                    "./setup_agent.sh <1-9>   # Configure ton IA locale\n"
                    "./docker.sh up           # Lance le projet complet\n"
                    "```\n"
                    "👉 **Frontend** : http://localhost:3005\n"
                    "👉 **Backend** : http://localhost:5000"
                ),
                "inline": False,
            },
        ],
        "footer": {"text": f"VCA II Team Cheat Sheet • Actualisé le {now_str}"},
    }

    embed_commands = {
        "title": "💻 COMMANDES DU PROJET & AUTOMATISATION",
        "description": "Distinction entre ce que vos IAs gèrent toutes seules et vos commandes manuelles :",
        "color": 0x10b981,  # Vert émeraude
        "fields": [
            {
                "name": "🤖 100% AUTOMATIQUE PAR VOS IAs (Vous n'avez rien à taper !)",
                "value": (
                    "Dès que vous donnez un prompt à votre IA (Cursor, Claude, Windsurf) :\n"
                    "• **🟡 Démarrage automatique** : L'IA exécute `./sync.sh work` ➔ notif Discord en jaune + verrous.\n"
                    "• **🟢 Fin automatique** : L'IA valide et exécute `./sync.sh done` ➔ notif Discord en vert + libère les verrous.\n"
                    "*(L'humain n'a jamais besoin de lancer ces 2 commandes manuellement !)*"
                ),
                "inline": False,
            },
            {
                "name": "👤 Commandes Utiles pour les Développeurs (Humains)",
                "value": (
                    "`./sync.sh status`\n"
                    "↳ Voir en direct ce que font les 5 autres postes et leurs verrous.\n\n"
                    "`./mode.sh eco` | `./mode.sh turbo`\n"
                    "↳ Basculer votre IA entre économie de tokens (-80%) et Thinking étendu.\n\n"
                    "`./seed.sh`\n"
                    "↳ Régénérer des fausses données réalistes pour la démo.\n\n"
                    "`./check.sh`\n"
                    "↳ Vérifier que le code est 100% propre (zéro conflit, 0 erreur TS).\n\n"
                    "`./docker.sh up|down|logs`\n"
                    "↳ Démarrer ou stopper les conteneurs locaux."
                ),
                "inline": False,
            },
        ],
    }

    embed_rules = {
        "title": "⚖️ BARÈME DU JURY & CHRONO DU HACKATHON",
        "description": (
            "**25 points au total** (5 critères × 5 pts). Les règles officielles VCA 2 (Art 6.2) :"
        ),
        "color": 0xf59e0b,  # Ambre / Or
        "fields": [
            {
                "name": "🎯 Les 5 Critères d'Évaluation (sur 5 chacun)",
                "value": (
                    "1. **Pertinence du Problème & Originalité** (Idée)\n"
                    "2. **Fonctionnalité & Richesse du MVP** ⚠️ *Départage n°1*\n"
                    "3. **Qualité & Fluidité de la Démo** ⚠️ *Départage n°2*\n"
                    "4. **Qualité du Pitch & Clarté**\n"
                    "5. **Expérience Utilisateur (UX) & Design**"
                ),
                "inline": True,
            },
            {
                "name": "⏰ Horaires & Moments Clés",
                "value": (
                    "• **Samedi 09h30** : Lancement & Annonce du thème\n"
                    "• **Dimanche 09h30** : Battles 1v1 (3 min chrono)\n"
                    "• **Dimanche 12h30** : 🔴 **Code Freeze** recommandé\n"
                    "• **Dimanche 14h00 Pile** : Dépôt final par mail (`vca@euratechnologies.com`)\n"
                    "• **Dimanche 15h30** : Grande Finale sur scène"
                ),
                "inline": True,
            },
            {
                "name": "🛡️ Règle Anti-Crash en Démo (Zéro Risque Wi-Fi)",
                "value": (
                    "Le réseau d'EuraTechnologies peut saturer à 300 personnes.\n"
                    "Notre client HTTP (`apiClient.ts`) bascule **automatiquement sur les données locales (mocks)** "
                    "si le backend est injoignable. L'appli ne plantera JAMAIS devant le jury."
                ),
                "inline": False,
            },
        ],
    }

    embed_territories = {
        "title": "🛡️ TERRITOIRES DE CODE STRICTS (RÈGLE D'OR)",
        "description": "Pour éviter tout conflit Git, chaque membre code uniquement dans sa zone :",
        "color": 0x8b5cf6,  # Violet
        "fields": [
            {
                "name": "Zone Exclusives",
                "value": (
                    "• **Rôle 1** : `project/contracts/` (types et contrats partagés)\n"
                    "• **Rôle 2** : `project/server/src/api/`, `services/`, `models/`\n"
                    "• **Rôle 3** : `project/client/src/components/ui/`, `layouts/`, design\n"
                    "• **Rôle 4** : `project/client/src/pages/`, `views/`, routing\n"
                    "• **Rôle 5** : `project/server/src/ai/`, prompts, LLMs\n"
                    "• **Rôle 6** : `scripts/`, `Dockerfile`, `docker-compose.yml`, `demo/`"
                ),
                "inline": False,
            },
        ],
        "footer": {"text": "Pour rafraîchir ces informations sur Discord, lance : ./info.sh"},
    }

    return {
        "username": "VCA II • Command Center",
        "avatar_url": "https://euratechnologies.com/wp-content/uploads/2021/03/logo-euratechnologies.png",
        "embeds": [embed_header, embed_commands, embed_rules, embed_territories],
    }

if __name__ == "__main__":
    payload = build_payload()
    print("📡 Publication du Centre de Commande sur Discord...")
    success = post_discord_message(payload)
    if success:
        print("✅ Centre de Commande & Cheat Sheet publiés avec succès sur Discord !")
    else:
        print("❌ Échec de publication sur Discord.", file=sys.stderr)
        sys.exit(1)
