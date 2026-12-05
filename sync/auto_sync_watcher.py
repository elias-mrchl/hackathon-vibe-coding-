#!/usr/bin/env python3
"""
auto_sync_watcher.py — Surveille les fichiers modifiés en temps réel
Si des fichiers sont modifiés dans le territoire de l'agent, synchronise et notifie automatiquement Discord !
"""
import os
import sys
import time
import subprocess
from datetime import datetime

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)

if len(sys.argv) < 2:
    print("Usage: python3 auto_sync_watcher.py <ROLE_NUMBER 1-9>")
    sys.exit(1)

ROLE = int(sys.argv[1])
ROLE_NAMES = {
    1: "e1 (Lead Architect)",
    2: "Ar1 (Backend Core)",
    3: "WIWI (Frontend UI)",
    4: "Na1 (Frontend App)",
    5: "NA2 (AI Features)",
    6: "al1 (DevOps & Démo)",
    7: "Realtime & Integrations",
    8: "QA & Security",
    9: "Frontend Viz & Polish"
}

print(f"👀 [AUTO-SYNC WATCHER] Démarré pour le Rôle {ROLE} ({ROLE_NAMES.get(ROLE)})")
print(f"📡 Les modifications de fichiers déclencheront automatiquement Discord & Git !")

last_synced_time = 0
last_files_hash = ""

def get_git_modified_files():
    try:
        res = subprocess.run(
            ["git", "status", "--porcelain"],
            cwd=PROJECT_ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        files = []
        for line in res.stdout.splitlines():
            line = line.strip()
            if line:
                parts = line.split(maxsplit=1)
                if len(parts) == 2:
                    status, filename = parts
                    # Ignore les fichiers de sync et de config locale
                    if not filename.startswith("sync/") and not filename in [".cursorrules", "CLAUDE.md", ".windsurfrules", ".env"]:
                        files.append(filename)
        return sorted(files)
    except Exception:
        return []

try:
    debounce_counter = 0
    active_working = False

    while True:
        time.sleep(2)
        modified = get_git_modified_files()

        if modified:
            current_hash = ",".join(modified)
            if current_hash != last_files_hash:
                last_files_hash = current_hash
                active_working = True
                files_preview = ", ".join(modified[:3])
                if len(modified) > 3:
                    files_preview += f" (+{len(modified)-3} fichiers)"
                print(f"⚡ [AUTO-SYNC] Détection de modifications : {files_preview}")
                subprocess.run(
                    [os.path.join(PROJECT_ROOT, "sync.sh"), "work", str(ROLE), f"Édition en cours : {files_preview}", ",".join(modified[:4])],
                    cwd=PROJECT_ROOT
                )
                debounce_counter = 0
            else:
                debounce_counter += 1
                # Si plus de modifications depuis 8 secondes, on passe en mode terminé
                if active_working and debounce_counter >= 4:
                    print(f"✅ [AUTO-SYNC] Fin de session d'édition détectée !")
                    subprocess.run(
                        [os.path.join(PROJECT_ROOT, "sync.sh"), "done", str(ROLE), f"Modifications terminées : {', '.join(modified[:3])}"],
                        cwd=PROJECT_ROOT
                    )
                    active_working = False
                    debounce_counter = 0

except KeyboardInterrupt:
    print("\n🛑 [AUTO-SYNC WATCHER] Arrêté.")
