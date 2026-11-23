#!/usr/bin/env python3
"""
scripts/seed_forge.py — Générateur de Données Réalistes pour Démo & Pitch (Seed Data Forge)
Génère instantanément des jeux de données immersifs et professionnels :
- Utilisateurs avec profils, rôles réalistes et avatars haute qualité.
- Métriques temporelles (courbes de croissance, stats pour graphiques).
- Flux d'activité récents (timeline, logs, notifications).
- Objets métiers selon preset (SaaS, AI Platform, E-commerce, Marketplace).

Usage:
  python3 scripts/seed_forge.py [options]
  Exemple: python3 scripts/seed_forge.py --preset saas --users 12
"""

import argparse
import json
import os
import random
import sys
from datetime import datetime, timedelta, timezone

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_JSON = os.path.join(PROJECT_ROOT, "project", "contracts", "seed_data.json")
OUTPUT_TS = os.path.join(PROJECT_ROOT, "project", "contracts", "seed.ts")

# Banques de données réalistes françaises & internationales
FIRST_NAMES = [
    "Alexandre", "Camille", "Thomas", "Sarah", "Lucas", "Léa", "Maxime", "Chloé",
    "Julien", "Emma", "Nicolas", "Manon", "Antoine", "Inès", "Romain", "Clara",
    "Hugo", "Julie", "Arthur", "Élise", "Gabriel", "Océane", "Théo", "Margaux"
]

LAST_NAMES = [
    "Marchal", "Dubois", "Moreau", "Laurent", "Simon", "Michel", "Lefebvre",
    "Leroy", "Roux", "David", "Bertrand", "Morel", "Fournier", "Girard",
    "Bonnet", "Dupont", "Lambert", "Fontaine", "Rousseau", "Vincent", "Muller"
]

ROLES = [
    "Lead AI Engineer", "VP of Product", "Chief Data Officer", "Senior Fullstack Developer",
    "Product Designer", "Head of Growth", "Machine Learning Researcher", "Engineering Manager",
    "Solutions Architect", "Cybersecurity Lead", "Founder & CEO", "Operations Director"
]

COMPANIES = [
    "EuraTech Labs", "VibeCore AI", "NeuralFlow", "HexaScale", "PulseMetrics",
    "OmniData", "Lille Quantum", "Synthetix Corp", "Nordic Ventures", "AetherOS"
]

AVATAR_COLLECTIONS = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80"
]

ACTIVITY_VERBS = [
    ("a déployé le modèle", "success"),
    ("a validé le contrat d'interface", "info"),
    ("a généré un rapport d'analyse", "primary"),
    ("a optimisé la latence d'inférence", "success"),
    ("a signalé une anomalie de sécurité", "warning"),
    ("a synchronisé les données multi-agents", "primary"),
    ("a intégré une nouvelle clé d'API", "info")
]

def generate_users(count=8):
    users = []
    used_names = set()
    for i in range(count):
        while True:
            fn = random.choice(FIRST_NAMES)
            ln = random.choice(LAST_NAMES)
            full = f"{fn} {ln}"
            if full not in used_names:
                used_names.add(full)
                break
        
        email = f"{fn.lower()}.{ln.lower()}@{random.choice(COMPANIES).lower().replace(' ', '')}.io"
        avatar = AVATAR_COLLECTIONS[i % len(AVATAR_COLLECTIONS)]
        users.append({
            "id": f"usr_{i+1:03d}",
            "name": full,
            "email": email,
            "role": random.choice(ROLES),
            "company": random.choice(COMPANIES),
            "avatar": avatar,
            "status": random.choice(["active", "active", "active", "idle", "busy"]),
            "joinedAt": (datetime.now(timezone.utc) - timedelta(days=random.randint(10, 365))).strftime("%Y-%m-%d")
        })
    return users

def generate_metrics(days=30):
    metrics = []
    base_users = 1200
    base_latency = 450
    now = datetime.now(timezone.utc)

    for d in range(days, -1, -1):
        dt = now - timedelta(days=d)
        # Tendance de croissance réaliste avec légères variations
        progress_factor = (30 - d) / 30
        users_count = int(base_users + (progress_factor * 850) + random.randint(-40, 60))
        api_requests = int(users_count * random.uniform(3.8, 5.2))
        latency_ms = max(180, int(base_latency - (progress_factor * 120) + random.randint(-25, 30)))
        satisfaction = round(min(99.4, 94.0 + (progress_factor * 4.5) + random.uniform(-0.5, 0.5)), 1)

        metrics.append({
            "date": dt.strftime("%Y-%m-%d"),
            "displayDate": dt.strftime("%d %b"),
            "activeUsers": users_count,
            "apiRequests": api_requests,
            "latencyMs": latency_ms,
            "satisfactionRate": satisfaction
        })
    return metrics

def generate_activities(users, count=10):
    activities = []
    now = datetime.now(timezone.utc)
    for i in range(count):
        user = random.choice(users)
        verb, category = random.choice(ACTIVITY_VERBS)
        mins_ago = (i * random.randint(12, 45)) + random.randint(2, 10)
        dt = now - timedelta(minutes=mins_ago)

        activities.append({
            "id": f"act_{i+1:03d}",
            "userId": user["id"],
            "userName": user["name"],
            "userAvatar": user["avatar"],
            "action": f"{verb} pour {random.choice(COMPANIES)}",
            "category": category,
            "timestamp": dt.isoformat(),
            "relativeTime": f"Il y a {mins_ago} min" if mins_ago < 60 else f"Il y a {mins_ago // 60} h"
        })
    return activities

def generate_items(users, count=6, preset="saas"):
    items = []
    PRESET_DATA = {
        "saas": [
            ("Pipeline d'Orchestration LLM", "IA", 98, "Production"),
            ("Algorithme d'Analyse Sémantique", "Data", 94, "Actif"),
            ("Module de Détection d'Anomalies", "Sécurité", 99, "Vérifié"),
            ("Agent de Traduction Temps Réel", "Multimodal", 91, "En cours"),
            ("Cluster de Cache Prédictif", "Infra", 96, "Optimisé"),
            ("Générateur de Synthèse Décisionnelle", "Business", 93, "Prêt")
        ]
    }

    templates = PRESET_DATA.get(preset, PRESET_DATA["saas"])
    for i in range(count):
        title, tag, score, badge = templates[i % len(templates)]
        author = random.choice(users)
        items.append({
            "id": f"item_{i+1:03d}",
            "title": title,
            "tag": tag,
            "score": score,
            "statusBadge": badge,
            "authorName": author["name"],
            "authorAvatar": author["avatar"],
            "updatedAt": (datetime.now(timezone.utc) - timedelta(hours=random.randint(1, 48))).isoformat()
        })
    return items

def main():
    parser = argparse.ArgumentParser(description="Seed Data Forge — Générateur de données immersives")
    parser.add_argument("--users", type=int, default=8, help="Nombre d'utilisateurs à générer")
    parser.add_argument("--metrics-days", type=int, default=30, help="Nombre de jours d'historique métriques")
    parser.add_argument("--preset", type=str, default="saas", help="Preset métier (saas, ai, etc.)")
    args = parser.parse_args()

    print("🎲 [SEED DATA FORGE] Génération d'un jeu de données haute qualité...")

    users = generate_users(args.users)
    metrics = generate_metrics(args.metrics_days)
    activities = generate_activities(users, count=12)
    items = generate_items(users, count=6, preset=args.preset)

    data = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "summary": {
            "totalUsers": len(users),
            "metricsDataPoints": len(metrics),
            "activitiesCount": len(activities),
            "itemsCount": len(items)
        },
        "users": users,
        "metrics": metrics,
        "activities": activities,
        "items": items
    }

    # Sauvegarde en JSON dans project/contracts/seed_data.json
    os.makedirs(os.path.dirname(OUTPUT_JSON), exist_ok=True)
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    # Sauvegarde en TypeScript typé dans project/contracts/seed.ts
    ts_content = f"""/**
 * DONNÉES DE SEED AUTO-GÉNÉRÉES PAR SEED DATA FORGE
 * Généré le : {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')}
 * 
 * Consommable directement dans vos composants React ou votre API Backend :
 * import {{ SEED_USERS, SEED_METRICS, SEED_ACTIVITIES, SEED_ITEMS }} from '@contracts/seed';
 */

export interface SeedUser {{
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  avatar: string;
  status: 'active' | 'idle' | 'busy';
  joinedAt: string;
}}

export interface SeedMetric {{
  date: string;
  displayDate: string;
  activeUsers: number;
  apiRequests: number;
  latencyMs: number;
  satisfactionRate: number;
}}

export interface SeedActivity {{
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: string;
  category: string;
  timestamp: string;
  relativeTime: string;
}}

export interface SeedItem {{
  id: string;
  title: string;
  tag: string;
  score: number;
  statusBadge: string;
  authorName: string;
  authorAvatar: string;
  updatedAt: string;
}}

export const SEED_DATA = {json.dumps(data, indent=2, ensure_ascii=False)} as const;

export const SEED_USERS: SeedUser[] = SEED_DATA.users as unknown as SeedUser[];
export const SEED_METRICS: SeedMetric[] = SEED_DATA.metrics as unknown as SeedMetric[];
export const SEED_ACTIVITIES: SeedActivity[] = SEED_DATA.activities as unknown as SeedActivity[];
export const SEED_ITEMS: SeedItem[] = SEED_DATA.items as unknown as SeedItem[];
"""

    with open(OUTPUT_TS, "w", encoding="utf-8") as f:
        f.write(ts_content)

    print("✅ Données générées avec succès !")
    print(f"👉 JSON : {os.path.relpath(OUTPUT_JSON, PROJECT_ROOT)}")
    print(f"👉 TypeScript : {os.path.relpath(OUTPUT_TS, PROJECT_ROOT)}")
    print(f"   • {len(users)} Utilisateurs crédibles avec avatars HD")
    print(f"   • {len(metrics)} Jours de métriques pour vos graphiques")
    print(f"   • {len(activities)} Événements de flux d'activité récents")
    print(f"   • {len(items)} Items structurés")

if __name__ == "__main__":
    main()
