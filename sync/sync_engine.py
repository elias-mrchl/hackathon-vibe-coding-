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

# Coût approximatif Gemini 2.5 Flash ($0.075 / 1M input, $0.30 / 1M output)
INPUT_COST_PER_TOKEN = 0.000000075
OUTPUT_COST_PER_TOKEN = 0.0000003


def estimate_token_cost_usd(input_tokens, output_tokens):
    return round((max(0, int(input_tokens)) * INPUT_COST_PER_TOKEN) + (max(0, int(output_tokens)) * OUTPUT_COST_PER_TOKEN), 6)


def normalize_tokens(raw_tokens):
    if not isinstance(raw_tokens, dict):
        raw_tokens = {}
    inp = max(0, int(raw_tokens.get("input", 0) or 0))
    out = max(0, int(raw_tokens.get("output", 0) or 0))
    total = raw_tokens.get("total")
    total = max(0, int(total)) if total is not None else (inp + out)
    if total < inp + out:
        total = inp + out
    calls = max(0, int(raw_tokens.get("calls", 0) or 0))
    cost = raw_tokens.get("estimated_cost_usd")
    if cost is None:
        cost = estimate_token_cost_usd(inp, out)
    else:
        cost = round(max(0.0, float(cost)), 6)
    return {
        "input": inp,
        "output": out,
        "total": total,
        "calls": calls,
        "estimated_cost_usd": cost
    }


def compute_global_tokens(agents):
    total_input = 0
    total_output = 0
    total_tokens = 0
    total_calls = 0
    total_cost = 0.0
    per_agent = []

    for a in agents:
        t = normalize_tokens(a.get("tokens"))
        total_input += t["input"]
        total_output += t["output"]
        total_tokens += t["total"]
        total_calls += t["calls"]
        total_cost += t["estimated_cost_usd"]
        per_agent.append({
            "agent": a.get("agent"),
            "role": a.get("role", f"Rôle {a.get('agent')}"),
            "status": a.get("status", "IDLE"),
            **t
        })

    return {
        "total_input": total_input,
        "total_output": total_output,
        "total_tokens": total_tokens,
        "total_calls": total_calls,
        "estimated_cost_usd": round(total_cost, 6),
        "agents": per_agent
    }


def format_num(n):
    return f"{int(n):,}".replace(",", " ")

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
        for i in range(1, 10):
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

VOICE_MSG_FILE = os.path.join(SYNC_DIR, ".voice_msg_id")

def update_voice_dashboard(agents=None):
    """Met à jour un message unique persistant dans le chat du salon vocal Discord (Sans clé API)."""
    voice_webhook = get_env_var("DISCORD_VOICE_WEBHOOK_URL")
    if not voice_webhook:
        return

    if not agents:
        agents = load_agents(auto_pull=False)

    # 🔴 Rouge : Occupé (IN_PROGRESS)
    # 🟢 Vert : En attente (IDLE)
    # 🟠 Orange : Utilisé mais pas occupé (DONE ou BLOCKED)
    emoji_map = {
        "IN_PROGRESS": "🔴",
        "IDLE": "🟢",
        "DONE": "🟠",
        "BLOCKED": "🟠"
    }
    label_map = {
        "IN_PROGRESS": "OCCUPÉ (En train de coder)",
        "IDLE": "EN ATTENTE (Disponible)",
        "DONE": "UTILISÉ (Prêt pour nouveau prompt)",
        "BLOCKED": "EN PAUSE (Attend dépendance)"
    }

    count_busy = sum(1 for a in agents if a.get("status") == "IN_PROGRESS")
    count_used = sum(1 for a in agents if a.get("status") in ("DONE", "BLOCKED"))
    count_idle = sum(1 for a in agents if a.get("status") == "IDLE")
    global_tokens = compute_global_tokens(agents)

    fields = []
    for a in agents:
        num = a.get("agent")
        role = a.get("role", f"Agent {num}")
        status = a.get("status", "IDLE")
        emoji = emoji_map.get(status, "🟢")
        lbl = label_map.get(status, "DISPONIBLE")
        task = a.get("current_task", "-")
        files = a.get("files_touched", [])
        t = normalize_tokens(a.get("tokens"))
        
        detail = f"• **Statut** : `{lbl}`"
        detail += f"\n• **Tokens** : `{format_num(t['total'])}` ({t['calls']} appels • ~`${t['estimated_cost_usd']:.4f}`)"
        if task and task != "Non initialisé":
            detail += f"\n• **Tâche** : {task}"
        if files and status == "IN_PROGRESS":
            detail += f"\n• 🔒 **Verrouille** : " + ", ".join([f"`{f}`" for f in files[:2]])
            
        fields.append({
            "name": f"{emoji} Agent {num} • {role}",
            "value": detail,
            "inline": False
        })

    now_str = datetime.now(timezone.utc).strftime("%H:%M:%S UTC")

    # Couleur d'accentuation de l'embed
    embed_color = 0xef4444 if count_busy > 0 else (0xf59e0b if count_used > 0 else 0x10b981)

    payload = {
        "username": "VCA II • Vocal Agent Tracker",
        "avatar_url": "https://euratechnologies.com/wp-content/uploads/2021/03/logo-euratechnologies.png",
        "embeds": [
            {
                "title": "🎙️ ÉTAT EN DIRECT DES 9 AGENTS DANS LE VOCAL",
                "description": (
                    f"**Synthèse de l'équipe** :\n"
                    f"🔴 **{count_busy} Occupé(s)**  |  🟠 **{count_used} Utilisé(s)**  |  🟢 **{count_idle} En attente**\n"
                    f"🪙 **Compteur Global (9 IAs)** : `{format_num(global_tokens['total_tokens'])}` tokens "
                    f"(`{format_num(global_tokens['total_input'])}` in / `{format_num(global_tokens['total_output'])}` out) "
                    f"• `{global_tokens['total_calls']}` appels • ~`${global_tokens['estimated_cost_usd']:.4f}`\n\n"
                    f"*Ce tableau de bord s'actualise automatiquement en temps réel sur ce message unique.*"
                ),
                "color": embed_color,
                "fields": fields,
                "footer": {"text": f"Dernière synchro à {now_str} • VCA II Multi-Agents"},
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        ]
    }

    msg_id = None
    if os.path.exists(VOICE_MSG_FILE):
        try:
            with open(VOICE_MSG_FILE, "r", encoding="utf-8") as f:
                msg_id = f.read().strip()
        except Exception:
            msg_id = None

    # 1. Tente de modifier le message existant via PATCH
    if msg_id:
        patch_url = f"{voice_webhook}/messages/{msg_id}"
        try:
            req = urllib.request.Request(
                patch_url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json", "User-Agent": "VCA-VoiceSync"},
                method="PATCH"
            )
            with urllib.request.urlopen(req, timeout=5) as resp:
                if resp.status in (200, 204):
                    return
        except urllib.error.HTTPError as e:
            if e.code != 404:
                print(f"Avertissement PATCH vocal Discord: {e}", file=sys.stderr)
        except Exception as e:
            print(f"Avertissement vocal Discord: {e}", file=sys.stderr)

    # 2. Si le message n'existe pas encore ou a été supprimé, POST d'un nouveau
    try:
        post_url = f"{voice_webhook}?wait=true"
        req = urllib.request.Request(
            post_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "User-Agent": "VCA-VoiceSync"},
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status in (200, 201):
                data = json.loads(resp.read().decode("utf-8"))
                new_msg_id = data.get("id")
                if new_msg_id:
                    with open(VOICE_MSG_FILE, "w", encoding="utf-8") as f:
                        f.write(str(new_msg_id))
    except Exception as e:
        print(f"Avertissement POST vocal Discord: {e}", file=sys.stderr)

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
    for i in range(1, 10):
        path = os.path.join(AGENTS_DIR, f"agent-{i}.json")
        if os.path.exists(path):
            try:
                with open(path, "r", encoding="utf-8") as f:
                    agent_data = json.load(f)
                    agent_data["tokens"] = normalize_tokens(agent_data.get("tokens"))
                    agents.append(agent_data)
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
                "tokens": normalize_tokens(None),
                "updated_at": datetime.now(timezone.utc).isoformat()
            })
    return agents

def save_agent(agent_data, notify_discord=True, push_git=True):
    agent_num = agent_data.get("agent")
    path = os.path.join(AGENTS_DIR, f"agent-{agent_num}.json")
    agent_data["tokens"] = normalize_tokens(agent_data.get("tokens"))
    agent_data["updated_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(agent_data, f, indent=2, ensure_ascii=False)
    
    # Génère le board localement sans re-puller pour ne pas écraser les changements
    generate_board(auto_pull=False)
    
    # Notifie sur Discord en premier
    if notify_discord:
        send_discord_notification(
            agent_num,
            agent_data.get("role", f"Agent {agent_num}"),
            agent_data.get("status", "IN_PROGRESS"),
            agent_data.get("current_task", ""),
            agent_data.get("files_touched", []),
            agent_data.get("needs_from_others", "")
        )
    
    # Met à jour le message persistant du salon vocal Discord si configuré
    update_voice_dashboard()
    
    # Push Git automatique vers les autres machines sans déclencher de hook
    if push_git:
        git_push_agent(agent_num, f"[{agent_data.get('status')}] {agent_data.get('current_task')}")

def generate_board(auto_pull=True):
    agents = load_agents(auto_pull=auto_pull)
    global_tokens = compute_global_tokens(agents)
    lines = [
        "# 📡 LIVE BOARD — ÉTAT EN TEMPS RÉEL DES 9 IAs",
        "> Ce fichier est le tableau de bord partagé. Chaque IA le consulte AVANT d'écrire du code pour ne jamais écraser le travail d'une autre IA.",
        f"> **Dernière mise à jour** : `{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}`",
        "",
        "---",
        "",
        "## 🪙 Compteur Global de Tokens (9 IAs)",
        "",
        f"- **Total Global** : `{format_num(global_tokens['total_tokens'])}` tokens (`{format_num(global_tokens['total_input'])}` in / `{format_num(global_tokens['total_output'])}` out)",
        f"- **Appels IA** : `{format_num(global_tokens['total_calls'])}` | **Coût estimé** : `${global_tokens['estimated_cost_usd']:.6f}`",
        "",
        "---",
        "",
        "## 🚦 Tableau Récapitulatif",
        "",
        "| Agent | Rôle | Statut | Tokens | Tâche En Cours | Fichiers Verrouillés / Modifiés | Dépendances / Attentes |",
        "|---|---|---|---|---|---|---|"
    ]

    for a in agents:
        agent_id = a.get("agent")
        role = a.get("role", f"Agent {agent_id}")
        status = STATUS_ICONS.get(a.get("status"), a.get("status"))
        t = normalize_tokens(a.get("tokens"))
        tokens_cell = f"`{format_num(t['total'])}` ({t['calls']}x)"
        task = a.get("current_task", "-")
        files = "<br>".join([f"`{f}`" for f in a.get("files_touched", [])]) if a.get("files_touched") else "*Aucun*"
        needs = a.get("needs_from_others", "-") or "-"
        lines.append(f"| **Agent {agent_id}** | **{role}** | {status} | {tokens_cell} | {task} | {files} | {needs} |")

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
    global_tokens = compute_global_tokens(agents)
    print("\n" + "=" * 78)
    print(" 📡 VIBE CODING ARENA II — LIVE BOARD DES 9 IAs")
    print("=" * 78)
    print(
        f" 🪙 TOKENS GLOBAUX (9 IAs) : {format_num(global_tokens['total_tokens'])} tokens "
        f"({format_num(global_tokens['total_input'])} in / {format_num(global_tokens['total_output'])} out) "
        f"| {global_tokens['total_calls']} appels | ~${global_tokens['estimated_cost_usd']:.6f}"
    )
    print("=" * 78)
    for a in agents:
        icon = STATUS_ICONS.get(a.get("status"), a.get("status"))
        t = normalize_tokens(a.get("tokens"))
        print(f"[{a['agent']}] {a['role'].ljust(35)} {icon}")
        print(f"    🪙 Tokens : {format_num(t['total'])} ({format_num(t['input'])} in / {format_num(t['output'])} out, {t['calls']} appels, ~${t['estimated_cost_usd']:.6f})")
        print(f"    🎯 Tâche  : {a.get('current_task')}")
        if a.get("files_touched"):
            print(f"    🔒 Fichiers : {', '.join(a.get('files_touched'))}")
        if a.get("needs_from_others"):
            print(f"    ⏳ Attend   : {a.get('needs_from_others')}")
        print("-" * 78)
    print(f"👉 Version markdown consultable dans : sync/LIVE_BOARD.md\n")


def print_tokens_summary(auto_pull=True):
    agents = load_agents(auto_pull=auto_pull)
    global_tokens = compute_global_tokens(agents)
    total_all = global_tokens["total_tokens"]
    print("\n" + "=" * 78)
    print(" 🪙 COMPTEUR GLOBAL DE TOKENS — 9 IAs")
    print("=" * 78)
    print(f" Total Global : {format_num(total_all)} tokens")
    print(f" Détail       : {format_num(global_tokens['total_input'])} input | {format_num(global_tokens['total_output'])} output")
    print(f" Appels       : {format_num(global_tokens['total_calls'])}")
    print(f" Coût estimé  : ${global_tokens['estimated_cost_usd']:.6f}")
    print("-" * 78)
    for item in global_tokens["agents"]:
        pct = (item["total"] / total_all * 100.0) if total_all > 0 else 0.0
        print(
            f" [Agent {item['agent']}] {item['role'][:36].ljust(36)} | "
            f"{format_num(item['total']).rjust(10)} tok ({pct:5.1f}%) | "
            f"{str(item['calls']).rjust(4)}x | ~${item['estimated_cost_usd']:.5f}"
        )
    print("=" * 78 + "\n")


def _load_single_agent(agent_id):
    if agent_id < 1 or agent_id > 9:
        raise ValueError(f"agent_id invalide ({agent_id}), attendu 1..9")
    path = os.path.join(AGENTS_DIR, f"agent-{agent_id}.json")
    data = {}
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    data["agent"] = agent_id
    data.setdefault("role", f"Rôle {agent_id}")
    data.setdefault("status", "IDLE")
    data.setdefault("current_task", "En attente")
    data.setdefault("files_touched", [])
    data.setdefault("exposes", [])
    data.setdefault("needs_from_others", "")
    data["tokens"] = normalize_tokens(data.get("tokens"))
    return data


if __name__ == "__main__":
    if len(sys.argv) < 2:
        generate_board()
        print_terminal_board()
        sys.exit(0)

    cmd = sys.argv[1]

    if cmd == "board" or cmd == "status":
        generate_board()
        print_terminal_board()

    elif cmd == "voice":
        update_voice_dashboard()
        print("✅ Tableau de bord vocal Discord mis à jour !")

    elif cmd == "tokens":
        sub = sys.argv[2] if len(sys.argv) > 2 else "status"
        if sub in ("status", "list", "show"):
            print_tokens_summary()
        elif sub == "add":
            if len(sys.argv) < 5:
                print("Usage: tokens add <agent_id 1-9> <input_tokens> [output_tokens] [calls]")
                sys.exit(1)
            agent_id = int(sys.argv[3])
            in_tok = max(0, int(sys.argv[4]))
            out_tok = max(0, int(sys.argv[5])) if len(sys.argv) > 5 else 0
            calls = max(0, int(sys.argv[6])) if len(sys.argv) > 6 else 1
            data = _load_single_agent(agent_id)
            t = data["tokens"]
            t["input"] += in_tok
            t["output"] += out_tok
            t["total"] = t["input"] + t["output"]
            t["calls"] += calls
            t["estimated_cost_usd"] = estimate_token_cost_usd(t["input"], t["output"])
            save_agent(data, notify_discord=False)
            print(f"✅ +{format_num(in_tok + out_tok)} tokens enregistrés pour Agent {agent_id} (Total Agent: {format_num(t['total'])})")
            print_tokens_summary(auto_pull=False)
        elif sub == "set":
            if len(sys.argv) < 5:
                print("Usage: tokens set <agent_id 1-9> <input_tokens> [output_tokens] [calls]")
                sys.exit(1)
            agent_id = int(sys.argv[3])
            in_tok = max(0, int(sys.argv[4]))
            out_tok = max(0, int(sys.argv[5])) if len(sys.argv) > 5 else 0
            calls = max(0, int(sys.argv[6])) if len(sys.argv) > 6 else 1
            data = _load_single_agent(agent_id)
            data["tokens"] = {
                "input": in_tok,
                "output": out_tok,
                "total": in_tok + out_tok,
                "calls": calls,
                "estimated_cost_usd": estimate_token_cost_usd(in_tok, out_tok),
            }
            save_agent(data, notify_discord=False)
            print(f"✅ Tokens Agent {agent_id} définis à {format_num(in_tok + out_tok)}")
            print_tokens_summary(auto_pull=False)
        elif sub == "reset":
            target_ids = [int(sys.argv[3])] if len(sys.argv) > 3 else list(range(1, 10))
            for aid in target_ids:
                data = _load_single_agent(aid)
                data["tokens"] = normalize_tokens(None)
                save_agent(data, notify_discord=False, push_git=(aid == target_ids[-1]))
            print(f"✅ Compteur de tokens réinitialisé ({'Agent ' + str(target_ids[0]) if len(target_ids) == 1 else '9 IAs'})")
            print_tokens_summary(auto_pull=False)
        else:
            print("Usage: tokens [status | add <id> <in> [out] [calls] | set <id> <in> [out] [calls] | reset [id]]")
            sys.exit(1)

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

        data = _load_single_agent(agent_id)
        data["status"] = status
        data["current_task"] = task
        if files:
            data["files_touched"] = files
        if needs:
            data["needs_from_others"] = needs
        save_agent(data)
        print(f"✅ Agent {agent_id} mis à jour : [{status}] {task}")
