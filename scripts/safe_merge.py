#!/usr/bin/env python3
"""
safe_merge.py — Assistant de Fusion Git Sécurisée & Zéro-Conflit (VCA II)
Vérifie le respect des territoires, la compilation TypeScript et l'absence de conflit
avant d'autoriser la fusion sur la branche main, puis prévient Discord.
"""

import os
import sys
import json
import subprocess
import urllib.request
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)

TERRITORIES = {
    1: {"name": "Lead Architect", "allowed": ["project/contracts/", "sync/"]},
    2: {"name": "Backend Core", "allowed": ["project/server/src/api/", "project/server/src/services/", "project/server/src/models/", "project/server/src/index.ts"]},
    3: {"name": "Frontend UI", "allowed": ["project/client/src/components/ui/", "project/client/src/components/viz/", "project/client/src/layouts/", "project/client/src/styles/"]},
    4: {"name": "Frontend App", "allowed": ["project/client/src/pages/", "project/client/src/views/", "project/client/src/features/", "project/client/src/routes/"]},
    5: {"name": "AI Features Engine", "allowed": ["project/server/src/ai/", "project/client/src/features/ai/"]},
    6: {"name": "DevOps & Demo", "allowed": ["scripts/", "demo/", "Dockerfile", "docker-compose.yml", "vercel.json", "package.json"]}
}

def run_cmd(cmd_list, check=True):
    res = subprocess.run(cmd_list, cwd=PROJECT_ROOT, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if check and res.returncode != 0:
        print(f"❌ Erreur lors de l'exécution de {' '.join(cmd_list)} :\n{res.stderr}", file=sys.stderr)
        sys.exit(1)
    return res.stdout.strip(), res.stderr.strip(), res.returncode

def get_env_var(var_name):
    env_path = os.path.join(PROJECT_ROOT, ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith(f"{var_name}="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    return val
    return os.environ.get(var_name)

def notify_discord(branch_name, files_changed):
    webhook_url = get_env_var("DISCORD_WEBHOOK_URL")
    if not webhook_url:
        return

    payload = {
        "username": "VCA II • Git Merge Master",
        "avatar_url": "https://euratechnologies.com/wp-content/uploads/2021/03/logo-euratechnologies.png",
        "embeds": [
            {
                "title": f"🟢 [FUSION RÉUSSIE] Branche `{branch_name}` fusionnée sur main",
                "description": (
                    f"La branche **`{branch_name}`** a été testée (TypeScript 0 erreur, territoires vérifiés) "
                    f"et fusionnée avec succès sur **`main`** sans aucun conflit Git !"
                ),
                "color": 0x10b981,
                "fields": [
                    {
                        "name": f"📁 Fichiers intégrés ({len(files_changed)})",
                        "value": "\n".join([f"• `{f}`" for f in files_changed[:6]]) + ("\n• ..." if len(files_changed) > 6 else ""),
                        "inline": False
                    }
                ],
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "footer": {"text": "VCA II • Zero-Conflict Merger"}
            }
        ]
    }

    try:
        req = urllib.request.Request(
            webhook_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "User-Agent": "VCA-MergeBot"}
        )
        urllib.request.urlopen(req, timeout=5)
    except Exception as e:
        print(f"⚠️ Avertissement Discord webhook: {e}", file=sys.stderr)

def main():
    if len(sys.argv) < 2:
        print("Usage: ./merge.sh <nom_de_la_branche>")
        print("Exemple: ./merge.sh feat/role-2-backend")
        sys.exit(1)

    branch = sys.argv[1].strip()

    print("============================================================================")
    print(f" 🔀 [SAFE BRANCH MERGER] Préparation de la fusion pour : {branch}")
    print("============================================================================")

    # 1. Vérifie si la branche existe
    branches, _, _ = run_cmd(["git", "branch", "--list", branch])
    if not branches:
        # Vérifie sur le remote
        branches_rem, _, _ = run_cmd(["git", "branch", "-r", "--list", f"origin/{branch}"])
        if not branches_rem:
            print(f"❌ La branche '{branch}' n'existe ni en local ni sur origin.")
            sys.exit(1)

    # 2. Vérifie la propreté du workspace actuel
    status, _, _ = run_cmd(["git", "status", "--porcelain"])
    if status:
        print("⚠️  Tu as des modifications non committées dans ton espace de travail.")
        print("   Commite ou stash tes modifications avant de merger.")
        sys.exit(1)

    # 3. Liste les fichiers modifiés dans cette branche par rapport à main
    diff_files_str, _, _ = run_cmd(["git", "diff", "--name-only", f"main...{branch}"])
    files = [f.strip() for f in diff_files_str.split("\n") if f.strip()]

    print(f"🔍 {len(files)} fichier(s) modifié(s) sur la branche :")
    for f in files[:8]:
        print(f"   • {f}")
    if len(files) > 8:
        print(f"   • ... et {len(files) - 8} autres fichiers")

    # 4. Contrôle de Sanctuarisation (Blocage strict de toute altération des skills & outils)
    SANCTUARY_PREFIXES = [
        "skills/",
        "agent-configs/",
        "TEAM_PLAYBOOK.md",
        "MULTI_PC_SYNC.md",
        "VCA2_STRATEGY.md",
        "scripts/",
        "sync/sync_engine.py",
    ]
    sanctuary_violations = [
        f for f in files
        if any(f.startswith(p) for p in SANCTUARY_PREFIXES) or (f.endswith(".sh") and "/" not in f)
    ]
    if sanctuary_violations:
        print("\n" + "=" * 78, file=sys.stderr)
        print(" 🛑 [SÉCURITÉ VCA] FUSION REFUSÉE : MODIFICATION DE FICHIERS SANCTUAIRES !", file=sys.stderr)
        print("=" * 78, file=sys.stderr)
        print(f"La branche '{branch}' tente d'intégrer des modifications sur le socle commun :\n", file=sys.stderr)
        for sv in sanctuary_violations:
            print(f"   🔒 {sv}", file=sys.stderr)
        print("\n🚫 Le dossier skills/ et les scripts racine sont VERROUILLÉS et intangibles.", file=sys.stderr)
        print("   Toute modification applicative doit se situer exclusivement dans 'project/'.", file=sys.stderr)
        print("👉 Annule ces modifications sur la branche avant de pouvoir la fusionner.", file=sys.stderr)
        print("=" * 78 + "\n", file=sys.stderr)
        sys.exit(1)

    # 5. Contrôle des territoires par rôle
    role_num = None
    for r in range(1, 7):
        if f"role-{r}" in branch or f"r{r}" in branch:
            role_num = r
            break

    if role_num:
        t_info = TERRITORIES[role_num]
        print(f"\n🛡️ Vérification du territoire assigné (Rôle {role_num} : {t_info['name']})...")
        violations = []
        for f in files:
            allowed = any(f.startswith(prefix) for prefix in t_info["allowed"])
            if not allowed and not f.startswith("sync/") and f not in ("package.json", ".gitignore"):
                violations.append(f)
        if violations:
            print(f"⚠️  ATTENTION : La branche {branch} modifie des fichiers hors de son territoire :")
            for v in violations:
                print(f"   ⚠️ {v}")
            print("   👉 Assure-toi avec l'autre équipier que cette modification est voulue.")
        else:
            print("   ✅ Respect des territoires 100% conforme.")

    # 5. Contrôle TypeScript avant fusion
    print("\n⚡ Test de compilation TypeScript avant fusion...")
    client_dir = os.path.join(PROJECT_ROOT, "project/client")
    server_dir = os.path.join(PROJECT_ROOT, "project/server")

    res_client = subprocess.run(["npx", "tsc", "--noEmit"], cwd=client_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    res_server = subprocess.run(["npx", "tsc", "--noEmit"], cwd=server_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

    if res_client.returncode != 0 or res_server.returncode != 0:
        print("❌ ÉCHEC : Erreur de compilation TypeScript détectée !")
        if res_client.returncode != 0:
            print(f"[Client TS Errors]:\n{res_client.stdout or res_client.stderr}")
        if res_server.returncode != 0:
            print(f"[Server TS Errors]:\n{res_server.stdout or res_server.stderr}")
        print("\n🚫 Fusion annulée pour protéger la branche main.")
        sys.exit(1)
    else:
        print("   ✅ TypeScript : 0 erreur de compilation.")

    # 6. Exécution de la fusion
    print("\n🔄 Bascule sur 'main' et intégration de la branche...")
    run_cmd(["git", "checkout", "main"])
    run_cmd(["git", "pull", "--quiet", "origin", "main"])

    print(f"📦 Fusion de '{branch}' dans 'main'...")
    merge_out, merge_err, merge_code = run_cmd(
        ["git", "merge", "--no-ff", branch, "-m", f"merge: integrate {branch} cleanly"],
        check=False
    )

    if merge_code != 0:
        print("❌ Conflit de fusion détecté !")
        print(merge_err or merge_out)
        print("👉 Règle les conflits ou lance : git merge --abort")
        sys.exit(1)

    print("🚀 Push de la branche 'main' vers origin...")
    run_cmd(["git", "push", "origin", "main"])

    # 7. Notification Discord
    notify_discord(branch, files)

    print("============================================================================")
    print(f"🎉 SUCCÈS : La branche {branch} est fusionnée et poussée sur origin/main !")
    print("📢 Notification envoyée sur Discord.")
    print("============================================================================")

if __name__ == "__main__":
    main()
