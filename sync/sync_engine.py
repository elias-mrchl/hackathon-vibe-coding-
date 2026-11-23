#!/usr/bin/env python3
import json
import os
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone

SYNC_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SYNC_DIR)
AGENTS_DIR = os.path.join(SYNC_DIR, "agents")
BOARD_MD = os.path.join(SYNC_DIR, "LIVE_BOARD.md")

STATUS_ICONS = {
    "IDLE": "⚪ [EN ATTENTE]",
    "IN_PROGRESS": "🟡 [EN COURS]",
    "BLOCKED": "🔴 [BLOQUÉ]",
    "DONE": "🟢 [TERMINÉ]"
}

def run_cmd(cmd_list, timeout=5):
    try:
        res = subprocess.run(cmd_list, cwd=PROJECT_ROOT, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=timeout)
        return res.returncode, res.stdout.strip(), res.stderr.strip()
    except Exception as e:
        return -1, "", str(e)

def get_current_role():
    """Récupère le rôle de la machine locale depuis git config."""
    code, role, _ = run_cmd(["git", "config", "user.role"])
    return role.strip() if code == 0 and role.strip() else None

def git_pull_sync():
    """Récupère silencieusement les fichiers des AUTRES PCs depuis Git sans écraser le sien."""
    try:
        # Fetch distant
        subprocess.run(
            ["git", "fetch", "--quiet", "origin"],
            cwd=PROJECT_ROOT,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=5
        )
        my_role = get_current_role()
        # On ne met à jour QUE les fichiers des autres agents depuis origin/main
        for i in range(1, 7):
            if str(i) != str(my_role):
                agent_file = f"sync/agents/agent-{i}.json"
                subprocess.run(
                    ["git", "checkout", "origin/main", "--", agent_file],
                    cwd=PROJECT_ROOT,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    timeout=3
                )
    except Exception:
        pass

def git_push_agent(agent_num, commit_msg):
    """Pousse immédiatement l'état de l'agent sur Git sans déclencher les hooks (évite la boucle)."""
    try:
        rel_path = f"sync/agents/agent-{agent_num}.json"
        board_path = "sync/LIVE_BOARD.md"
        subprocess.run(["git", "add", rel_path, board_path], cwd=PROJECT_ROOT, check=True)
        # --no-verify est crucial pour ne pas déclencher le hook post-commit !
        subprocess.run(
            ["git", "commit", "--no-verify", "-m", f"sync(agent-{agent_num}): {commit_msg}"],
            cwd=PROJECT_ROOT,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        # Push en arrière-plan sans bloquer
        subprocess.Popen(
            ["git", "push", "origin", "HEAD"],
            cwd=PROJECT_ROOT,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
    except Exception:
        pass

def get_env_var(var_name):
    """Récupère une variable d'environnement depuis os.environ ou le fichier .env."""
    if var_name in os.environ and os.environ[var_name]:
        return os.environ[var_name]
    env_path = os.path.join(PROJECT_ROOT, ".env")
    if os.path.exists(env_path):
        try:
            with open(env_path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line.startswith(f"{var_name}=") or line.startswith(f"export {var_name}="):
                        val = line.split("=", 1)[1].strip()
                        if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
                            val = val[1:-1]
                        return val
        except Exception:
            pass
    return None

def send_discord_notification(agent_num, role, status, task, files, needs=""):
    """Envoie une notification riche (Embed) sur Discord si un webhook est configuré."""
    webhook_url = get_env_var("DISCORD_WEBHOOK_URL")
    if not webhook_url:
        return

    status_colors = {
        "IN_PROGRESS": 16766720,  # Jaune / Or
        "DONE": 65280,            # Vert
        "BLOCKED": 16711680,       # Rouge
        "IDLE": 8421504           # Gris
    }
    status_titles = {
        "IN_PROGRESS": "🟡 En cours d'exécution",
        "DONE": "🟢 Tâche terminée avec succès",
        "BLOCKED": "🔴 Bloqué sur une dépendance",
        "IDLE": "⚪ En attente de tâche"
    }

    embed_fields = [
        {"name": "🎯 Tâche", "value": task or "Aucune tâche spécifiée", "inline": False}
    ]

    if files:
        embed_fields.append({
            "name": "🔒 Fichiers Verrouillés (Ne pas modifier)",
            "value": "\n".join([f"`{f}`" for f in files]),
            "inline": False
        })

    if needs:
        embed_fields.append({
            "name": "⏳ Attend / Dépendance",
            "value": needs,
            "inline": True
        })

    status_messages = {
        "IN_PROGRESS": f"🟡 **Agent {agent_num} ({role})** a DÉMARRÉ une tâche !",
        "DONE": f"🟢 **Agent {agent_num} ({role})** a TERMINÉ sa tâche !",
        "BLOCKED": f"🔴 **Agent {agent_num} ({role})** est BLOQUÉ !",
        "IDLE": f"⚪ **Agent {agent_num} ({role})** est en attente."
    }

    payload = {
        "username": f"Agent {agent_num} • {role}",
        "content": status_messages.get(status, f"🔵 **Agent {agent_num}** mise à jour"),
        "embeds": [
            {
                "title": f"[{status_titles.get(status, status)}] Agent {agent_num}",
                "description": f"**Rôle :** {role}",
                "color": status_colors.get(status, 3447003),
                "fields": embed_fields,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "footer": {"text": "VCA II • Synchronisation Multi-PC"}
            }
        ]
    }

    try:
        req = urllib.request.Request(
            webhook_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "User-Agent": "VCA-SyncBot"}
        )
        urllib.request.urlopen(req, timeout=4)
    except Exception as e:
        print(f"Avertissement webhook Discord: {e}", file=sys.stderr)

def load_agents(auto_pull=True):
    if auto_pull:
        git_pull_sync()
    agents = []
    if not os.path.exists(AGENTS_DIR):
        os.makedirs(AGENTS_DIR, exist_ok=True)
    for i in range(1, 7):
        path = os.path.join(AGENTS_DIR, f"agent-{i}.json")
        if os.path.exists(path):
            try:
                with open(path, "r", encoding="utf-8") as f:
                    agents.append(json.load(f))
            except Exception as e:
                print(f"Erreur lecture {path}: {e}", file=sys.stderr)
        else:
            agents.append({
                "agent": i,
                "role": f"Rôle {i}",
                "status": "IDLE",
                "current_task": "Non initialisé",
                "files_touched": [],
                "exposes": [],
                "needs_from_others": "",
                "updated_at": datetime.now(timezone.utc).isoformat()
            })
    return agents

def save_agent(agent_data):
    agent_num = agent_data.get("agent")
    path = os.path.join(AGENTS_DIR, f"agent-{agent_num}.json")
    agent_data["updated_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(agent_data, f, indent=2, ensure_ascii=False)
    
    # Génère le board localement sans re-puller pour ne pas écraser les changements
    generate_board(auto_pull=False)
    
    # Notifie sur Discord en premier
    send_discord_notification(
        agent_num,
        agent_data.get("role", f"Agent {agent_num}"),
        agent_data.get("status", "IN_PROGRESS"),
        agent_data.get("current_task", ""),
        agent_data.get("files_touched", []),
        agent_data.get("needs_from_others", "")
    )
    
    # Push Git automatique vers les autres machines sans déclencher de hook
    git_push_agent(agent_num, f"[{agent_data.get('status')}] {agent_data.get('current_task')}")

def generate_board(auto_pull=True):
    agents = load_agents(auto_pull=auto_pull)
    lines = [
        "# 📡 LIVE BOARD — ÉTAT EN TEMPS RÉEL DES 6 IAs",
        "> Ce fichier est le tableau de bord partagé. Chaque IA le consulte AVANT d'écrire du code pour ne jamais écraser le travail d'une autre IA.",
        f"> **Dernière mise à jour** : `{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}`",
        "",
        "---",
        "",
        "## 🚦 Tableau Récapitulatif",
        "",
        "| Agent | Rôle | Statut | Tâche En Cours | Fichiers Verrouillés / Modifiés | Dépendances / Attentes |",
        "|---|---|---|---|---|---|"
    ]

    for a in agents:
        agent_id = a.get("agent")
        role = a.get("role", f"Agent {agent_id}")
        status = STATUS_ICONS.get(a.get("status"), a.get("status"))
        task = a.get("current_task", "-")
        files = "<br>".join([f"`{f}`" for f in a.get("files_touched", [])]) if a.get("files_touched") else "*Aucun*"
        needs = a.get("needs_from_others", "-") or "-"
        lines.append(f"| **Agent {agent_id}** | **{role}** | {status} | {task} | {files} | {needs} |")

    lines.extend([
        "",
        "---",
        "",
        "## 📦 Ce que chaque Agent met à disposition des autres (Expose)",
        ""
    ])

    for a in agents:
        exposes = a.get("exposes", [])
        if exposes:
            lines.append(f"- **Agent {a['agent']} ({a['role']})** :")
            for item in exposes:
                lines.append(f"  - ✅ {item}")

    lines.extend([
        "",
        "---",
        "### 🛡️ Règle d'or pour les IAs :",
        "1. **CONSULTER** ce fichier avant de coder.",
        "2. **NE JAMAIS TOUCHER** aux fichiers listés dans la colonne *Fichiers Verrouillés* d'un autre agent.",
        "3. **SIGNALER** immédiatement toute nouvelle tâche via `sync/agents/agent-X.json` ou `./sync.sh`."
    ])

    with open(BOARD_MD, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    return "\n".join(lines)

def print_terminal_board():
    agents = load_agents()
    print("\n" + "=" * 78)
    print(" 📡 VIBE CODING ARENA II — LIVE BOARD DES 6 IAs")
    print("=" * 78)
    for a in agents:
        icon = STATUS_ICONS.get(a.get("status"), a.get("status"))
        print(f"[{a['agent']}] {a['role'].ljust(35)} {icon}")
        print(f"    🎯 Tâche : {a.get('current_task')}")
        if a.get("files_touched"):
            print(f"    🔒 Fichiers : {', '.join(a.get('files_touched'))}")
        if a.get("needs_from_others"):
            print(f"    ⏳ Attend   : {a.get('needs_from_others')}")
        print("-" * 78)
    print(f"👉 Version markdown consultable dans : sync/LIVE_BOARD.md\n")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        generate_board()
        print_terminal_board()
        sys.exit(0)

    cmd = sys.argv[1]

    if cmd == "board" or cmd == "status":
        generate_board()
        print_terminal_board()

    elif cmd == "update":
        # python3 sync_engine.py update <agent_id> <status> <task> [files_comma_separated] [needs]
        if len(sys.argv) < 5:
            print("Usage: update <agent_id> <status: IDLE|IN_PROGRESS|BLOCKED|DONE> <task> [files_csv] [needs]")
            sys.exit(1)
        agent_id = int(sys.argv[2])
        status = sys.argv[3]
        task = sys.argv[4]
        files = [f.strip() for f in sys.argv[5].split(",") if f.strip()] if len(sys.argv) > 5 else []
        needs = sys.argv[6] if len(sys.argv) > 6 else ""

        path = os.path.join(AGENTS_DIR, f"agent-{agent_id}.json")
        data = {}
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
        data["agent"] = agent_id
        data["status"] = status
        data["current_task"] = task
        if files:
            data["files_touched"] = files
        if needs:
            data["needs_from_others"] = needs
        save_agent(data)
        print(f"✅ Agent {agent_id} mis à jour : [{status}] {task}")
