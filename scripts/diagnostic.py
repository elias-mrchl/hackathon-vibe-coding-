#!/usr/bin/env python3
"""
scripts/diagnostic.py — Test complet de l'environnement de développement
Vérifie la machine, les runtimes, Git, les fichiers d'agents, la connectivité et poste le bilan sur Discord.
"""

import json
import os
import platform
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timezone

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def get_env_var(var_name):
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

def check_command(cmd_args):
    try:
        res = subprocess.run(cmd_args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=5)
        if res.returncode == 0:
            return res.stdout.strip().splitlines()[0]
    except Exception:
        pass
    return None

def check_connectivity(url):
    start = time.time()
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "VCA-HealthCheck"})
        with urllib.request.urlopen(req, timeout=4) as response:
            latency_ms = int((time.time() - start) * 1000)
            return True, latency_ms, response.status
    except urllib.error.HTTPError as e:
        latency_ms = int((time.time() - start) * 1000)
        return True, latency_ms, e.code
    except Exception as e:
        latency_ms = int((time.time() - start) * 1000)
        return False, latency_ms, str(e)

def run_diagnostics():
    checks = []
    warnings = []
    errors = []

    # 1. Identité Machine & Dev
    hostname = socket.gethostname()
    os_name = f"{platform.system()} {platform.release()}"
    git_user = check_command(["git", "config", "user.name"]) or "Non défini"
    git_role = check_command(["git", "config", "user.role"]) or "Non configuré"
    git_branch = check_command(["git", "branch", "--show-current"]) or "main"
    git_commit = check_command(["git", "rev-parse", "--short", "HEAD"]) or "Aucun"

    role_names = {
        "1": "1 (Lead Architect)",
        "2": "2 (Backend Core)",
        "3": "3 (Frontend UI)",
        "4": "4 (Frontend App)",
        "5": "5 (AI Features)",
        "6": "6 (DevOps & Démo)"
    }
    role_display = role_names.get(str(git_role), f"Rôle {git_role}")

    # 2. Runtimes
    py_ver = f"{platform.python_version()}"
    node_ver = check_command(["node", "--version"])
    npm_ver = check_command(["npm", "--version"])
    pnpm_ver = check_command(["pnpm", "--version"])
    bun_ver = check_command(["bun", "--version"])

    checks.append(("Python", py_ver, True))
    if node_ver:
        checks.append(("Node.js", node_ver, True))
    else:
        checks.append(("Node.js", "Non installé", False))
        warnings.append("Node.js n'est pas encore installé sur cette machine.")

    pkg_managers = []
    if npm_ver: pkg_managers.append(f"npm ({npm_ver})")
    if pnpm_ver: pkg_managers.append(f"pnpm ({pnpm_ver})")
    if bun_ver: pkg_managers.append(f"bun ({bun_ver})")
    checks.append(("Package Managers", ", ".join(pkg_managers) if pkg_managers else "Aucun", bool(pkg_managers)))

    # 3. Git & Remote
    remote_url = check_command(["git", "remote", "get-url", "origin"])
    if remote_url:
        checks.append(("Git Remote", remote_url, True))
    else:
        checks.append(("Git Remote", "Aucun remote 'origin' trouvé", False))
        errors.append("Le repo n'a pas de remote 'origin' configuré.")

    # 4. Agent Rules & Hooks
    rules_ok = os.path.exists(os.path.join(PROJECT_ROOT, ".cursorrules")) or os.path.exists(os.path.join(PROJECT_ROOT, "CLAUDE.md"))
    hook_ok = os.path.exists(os.path.join(PROJECT_ROOT, ".git", "hooks", "post-commit"))

    if rules_ok:
        checks.append(("Règles IA (.cursorrules/CLAUDE.md)", "Actives", True))
    else:
        checks.append(("Règles IA", "Manquantes (Lance ./setup_agent.sh)", False))
        warnings.append("Les règles IA locales (.cursorrules) ne sont pas générées.")

    if hook_ok:
        checks.append(("Git Hook Auto-Sync", "Installé", True))
    else:
        checks.append(("Git Hook Auto-Sync", "Non installé", False))
        warnings.append("Le hook Git post-commit n'est pas installé.")

    # 5. Configuration & Secrets (.env)
    env_exists = os.path.exists(os.path.join(PROJECT_ROOT, ".env"))
    main_webhook = get_env_var("DISCORD_WEBHOOK_URL")
    diag_webhook = get_env_var("DISCORD_DIAGNOSTIC_WEBHOOK_URL")
    gemini_key = get_env_var("GEMINI_API_KEY")

    checks.append((".env Fichier", "Présent" if env_exists else "Manquant", env_exists))
    checks.append(("Webhook Sync", "Configuré" if main_webhook else "Manquant", bool(main_webhook)))
    checks.append(("Webhook Diagnostic", "Configuré" if diag_webhook else "Manquant", bool(diag_webhook)))

    if not main_webhook:
        errors.append("DISCORD_WEBHOOK_URL est manquant dans le .env.")
    if not diag_webhook:
        warnings.append("DISCORD_DIAGNOSTIC_WEBHOOK_URL n'est pas configuré.")

    if git_role == "5" and not gemini_key:
        warnings.append("L'Agent 5 (AI Engine) n'a pas de GEMINI_API_KEY configurée dans son .env.")

    # 6. Connectivité Réseau & Latence
    net_github, lat_github, _ = check_connectivity("https://github.com")
    net_discord, lat_discord, _ = check_connectivity("https://discord.com")
    net_gemini, lat_gemini, _ = check_connectivity("https://generativelanguage.googleapis.com")

    checks.append(("Accès GitHub", f"OK ({lat_github}ms)" if net_github else f"Échec ({lat_github}ms)", net_github))
    checks.append(("Accès Discord", f"OK ({lat_discord}ms)" if net_discord else f"Échec ({lat_discord}ms)", net_discord))
    checks.append(("Accès API Gemini", f"OK ({lat_gemini}ms)" if net_gemini else f"Échec ({lat_gemini}ms)", net_gemini))

    if not net_github or not net_discord:
        errors.append("Problème de connexion réseau détecté vers GitHub ou Discord.")

    # Bilan Global
    if errors:
        global_status = "CRITICAL"
        status_color = 16711680  # Rouge
        status_emoji = "❌"
        status_text = "ERREURS BLOQUANTES DÉTECTÉES"
    elif warnings:
        global_status = "WARNING"
        status_color = 16766720  # Jaune / Orange
        status_emoji = "⚠️"
        status_text = "OPÉRATIONNEL AVEC AVERTISSEMENTS"
    else:
        global_status = "OK"
        status_color = 65280     # Vert
        status_emoji = "✅"
        status_text = "100% PRÊT POUR LE HACKATHON"

    # Affichage Terminal
    print("\n" + "=" * 76)
    print(f" 🩺 RAPPORT DE SANTÉ & DIAGNOSTIC DE L'ENVIRONNEMENT ({status_emoji} {status_text})")
    print("=" * 76)
    print(f"💻 Machine   : {hostname} ({os_name})")
    print(f"👤 Dev / Git : {git_user} | Rôle IA : {role_display}")
    print(f"🌿 Branche   : {git_branch} (commit {git_commit})")
    print("-" * 76)
    for label, val, ok in checks:
        icon = "✅" if ok else "⚠️"
        print(f"  {icon} {label.ljust(32)} : {val}")
    print("-" * 76)

    if errors:
        print("❌ ERREURS :")
        for err in errors:
            print(f"   • {err}")
    if warnings:
        print("⚠️  AVERTISSEMENTS :")
        for w in warnings:
            print(f"   • {w}")
    print("=" * 76)

    # Envoi sur le salon Discord Diagnostic
    target_webhook = diag_webhook or main_webhook
    if target_webhook:
        send_diagnostic_to_discord(
            target_webhook,
            hostname,
            os_name,
            git_user,
            role_display,
            git_branch,
            git_commit,
            checks,
            warnings,
            errors,
            global_status,
            status_color,
            status_emoji,
            status_text
        )

def send_diagnostic_to_discord(webhook_url, hostname, os_name, git_user, role_display, branch, commit, checks, warnings, errors, status, color, emoji, status_text):
    fields = [
        {
            "name": "💻 Machine & Développeur",
            "value": f"**Dev :** `{git_user}`\n**Rôle IA :** `{role_display}`\n**Machine :** `{hostname}` ({os_name})\n**Git :** `{branch}` (`{commit}`)",
            "inline": False
        }
    ]

    # Runtimes & Environnement
    runtimes_summary = []
    for label, val, ok in checks:
        if label in ["Python", "Node.js", "Package Managers", "Règles IA (.cursorrules/CLAUDE.md)", "Git Hook Auto-Sync"]:
            icon = "✅" if ok else "⚠️"
            runtimes_summary.append(f"{icon} **{label} :** `{val}`")

    fields.append({
        "name": "⚙️ Runtimes & IA Setup",
        "value": "\n".join(runtimes_summary),
        "inline": False
    })

    # Connectivité Réseau
    net_summary = []
    for label, val, ok in checks:
        if "Accès" in label or "Webhook" in label or "Remote" in label:
            icon = "✅" if ok else "⚠️"
            net_summary.append(f"{icon} **{label} :** `{val}`")

    fields.append({
        "name": "🌐 Réseau & Synchronisation",
        "value": "\n".join(net_summary),
        "inline": False
    })

    if errors:
        fields.append({
            "name": "❌ Erreurs à corriger",
            "value": "\n".join([f"• {e}" for e in errors]),
            "inline": False
        })
    elif warnings:
        fields.append({
            "name": "⚠️ Avertissements (Non-bloquant)",
            "value": "\n".join([f"• {w}" for w in warnings]),
            "inline": False
        })

    payload = {
        "username": f"VCA HealthCheck • {hostname}",
        "embeds": [
            {
                "title": f"{emoji} Bilan PC : {status_text}",
                "description": f"Rapport de diagnostic exécuté le `{datetime.now().strftime('%d/%m/%Y à %H:%M:%S')}`",
                "color": color,
                "fields": fields,
                "footer": {"text": "Vibe Coding Arena II • EuraTechnologies"}
            }
        ]
    }

    try:
        req = urllib.request.Request(
            webhook_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "User-Agent": "VCA-HealthCheck"}
        )
        res = urllib.request.urlopen(req, timeout=5)
        if res.status in (200, 204):
            print("🚀 Rapport de diagnostic envoyé avec succès sur le salon Discord dédié !")
    except Exception as e:
        print(f"Erreur d'envoi du rapport Discord : {e}")

if __name__ == "__main__":
    run_diagnostics()
