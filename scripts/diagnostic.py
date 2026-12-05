#!/usr/bin/env python3
"""
scripts/diagnostic.py — Inspecteur Git & Santé d'Exécution du Projet
Vérifie en profondeur :
1. L'état Git (synchronisation avec origin, retard/avance, conflits résiduels).
2. L'exécution du code (syntaxe Python/Bash/JSON, build TypeScript/Node si présent).
3. Le respect des territoires des agents (aucun agent ne déborde sur les fichiers des autres).
4. Envoie le compte-rendu complet sur le salon Discord dédié.
"""

import json
import os
import platform
import py_compile
import re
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

def run_cmd(cmd_list, timeout=10):
    try:
        res = subprocess.run(cmd_list, cwd=PROJECT_ROOT, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=timeout)
        return res.returncode, res.stdout.strip(), res.stderr.strip()
    except Exception as e:
        return -1, "", str(e)

# =============================================================================
# 1. INSPECTION GIT COMPLÈTE
# =============================================================================
def check_git_health():
    git_results = []
    warnings = []
    errors = []

    # Vérifie si .git existe
    if not os.path.exists(os.path.join(PROJECT_ROOT, ".git")):
        errors.append("Le dossier .git est introuvable !")
        return {"status": "CRITICAL", "details": [("Git Repo", "Non initialisé", False)], "errors": errors, "warnings": warnings}

    # Branche courante
    code, branch, _ = run_cmd(["git", "branch", "--show-current"])
    branch = branch or "HEAD détachée"
    git_results.append(("Branche actuelle", branch, branch != "HEAD détachée"))
    if branch == "HEAD détachée":
        warnings.append("Tu es en mode 'HEAD détachée'. Reviens sur une branche avec git checkout main")

    # Fetch distant pour comparer avec origin
    print("⏳ Synchronisation avec GitHub (git fetch origin)...")
    code, _, _ = run_cmd(["git", "fetch", "origin", "--quiet"], timeout=8)
    
    # Vérification avance / retard par rapport à origin/main
    code, rev_count, _ = run_cmd(["git", "rev-list", "--left-right", "--count", "HEAD...origin/main"])
    if code == 0 and rev_count:
        parts = rev_count.split()
        if len(parts) == 2:
            ahead, behind = int(parts[0]), int(parts[1])
            if behind > 0:
                git_results.append(("Retard sur origin/main", f"⚠️ En retard de {behind} commit(s)", False))
                warnings.append(f"Ton PC a {behind} commit(s) de retard sur origin/main ! Fais 'git pull' pour récupérer le travail des autres.")
            else:
                git_results.append(("Synchronisation origin/main", "✅ À jour avec le repo distant", True))

            if ahead > 0:
                git_results.append(("Commits non pushés", f"{ahead} commit(s) d'avance", True))
                warnings.append(f"Tu as {ahead} commit(s) locaux non pushés sur GitHub. Pense à faire 'git push' !")
    else:
        git_results.append(("Synchronisation distante", "Impossible de joindre origin", False))

    # Modifications locales non committées
    code, status_out, _ = run_cmd(["git", "status", "--porcelain"])
    modified_files = []
    if status_out:
        for line in status_out.splitlines():
            line = line.strip()
            if line:
                modified_files.append(line)
        git_results.append(("Modifications locales", f"{len(modified_files)} fichier(s) non committé(s)", len(modified_files) == 0))
        if len(modified_files) > 5:
            warnings.append(f"Tu as {len(modified_files)} fichiers non committés dans ton workspace.")
    else:
        git_results.append(("État de l'arbre de travail", "Propre (Working tree clean)", True))

    # Détection des marqueurs de conflits de merge résiduels sur fichiers texte
    conflict_files = []
    current_script_rel = os.path.relpath(__file__, PROJECT_ROOT)
    TEXT_EXTENSIONS = (".ts", ".tsx", ".js", ".jsx", ".py", ".json", ".md", ".html", ".css", ".sh", ".sql", ".prisma", ".yaml", ".yml")
    
    for root, dirs, files in os.walk(PROJECT_ROOT):
        # Ignore .git, node_modules et __pycache__
        for d in [".git", "node_modules", "__pycache__", ".next", "dist", "build"]:
            if d in dirs:
                dirs.remove(d)
        for f in files:
            if not f.endswith(TEXT_EXTENSIONS):
                continue
            file_path = os.path.join(root, f)
            rel = os.path.relpath(file_path, PROJECT_ROOT)
            if rel == current_script_rel:
                continue
            try:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as content_file:
                    content = content_file.read()
                    # Vérifie la présence des vrais délimiteurs de conflits Git
                    if "\n<<<<<<< " in content and "\n>>>>>>> " in content:
                        conflict_files.append(rel)
            except Exception:
                pass

    if conflict_files:
        git_results.append(("Conflits Git détectés", f"❌ CONFLITS DANS : {', '.join(conflict_files)}", False))
        errors.append(f"Conflits Git non résolus détectés dans : {', '.join(conflict_files)} ! Le code ne fonctionnera pas.")
    else:
        git_results.append(("Conflits de fusion", "Zéro conflit détecté", True))

    return {
        "branch": branch,
        "details": git_results,
        "warnings": warnings,
        "errors": errors,
        "conflict_files": conflict_files,
        "modified_count": len(modified_files)
    }

# =============================================================================
# 2. VÉRIFICATION D'EXÉCUTION DU CODE ("Si tout s'exécute bien")
# =============================================================================
def check_code_execution():
    exec_results = []
    warnings = []
    errors = []

    # A. Syntaxe Python
    py_files = []
    py_errors = []
    for root, dirs, files in os.walk(PROJECT_ROOT):
        if ".git" in dirs: dirs.remove(".git")
        if "node_modules" in dirs: dirs.remove("node_modules")
        for f in files:
            if f.endswith(".py"):
                py_path = os.path.join(root, f)
                py_files.append(py_path)
                try:
                    py_compile.compile(py_path, doraise=True)
                except py_compile.PyCompileError as e:
                    py_errors.append(f"{os.path.relpath(py_path, PROJECT_ROOT)}: {e}")

    if py_errors:
        exec_results.append(("Syntaxe Python", f"❌ {len(py_errors)} erreur(s)", False))
        errors.extend(py_errors)
    else:
        exec_results.append(("Syntaxe Python", f"✅ {len(py_files)} script(s) valides", True))

    # B. Syntaxe Bash
    sh_files = [f for f in os.listdir(PROJECT_ROOT) if f.endswith(".sh")]
    sh_errors = []
    for sh in sh_files:
        code, _, err = run_cmd(["bash", "-n", os.path.join(PROJECT_ROOT, sh)])
        if code != 0:
            sh_errors.append(f"{sh}: {err}")

    if sh_errors:
        exec_results.append(("Scripts Bash", f"❌ {len(sh_errors)} script(s) invalides", False))
        errors.extend(sh_errors)
    else:
        exec_results.append(("Scripts Bash", f"✅ {len(sh_files)} scripts testés avec succès", True))

    # C. Validation des fichiers JSON (notamment sync/agents)
    json_errors = []
    agents_dir = os.path.join(PROJECT_ROOT, "sync", "agents")
    if os.path.exists(agents_dir):
        for jf in os.listdir(agents_dir):
            if jf.endswith(".json"):
                jpath = os.path.join(agents_dir, jf)
                try:
                    with open(jpath, "r", encoding="utf-8") as f:
                        json.load(f)
                except Exception as e:
                    json_errors.append(f"{jf}: {e}")

    if json_errors:
        exec_results.append(("Fichiers d'état JSON", f"❌ {len(json_errors)} erreur(s)", False))
        errors.extend(json_errors)
    else:
        exec_results.append(("Fichiers d'état JSON", "✅ Tous les fichiers agents sont valides", True))

    # D. Test d'exécution du synchroniseur (./sync.sh board)
    code, stdout, stderr = run_cmd(["./sync.sh", "board"])
    if code == 0 and "LIVE BOARD DES 9 IAs" in stdout:
        exec_results.append(("Moteur de Sync (sync.sh)", "✅ S'exécute parfaitement (code 0)", True))
    else:
        exec_results.append(("Moteur de Sync (sync.sh)", "❌ Échec d'exécution", False))
        errors.append(f"Le script ./sync.sh board a échoué : {stderr}")

    # E. Test TypeScript / Node Build si package.json existe
    pkg_json_path = os.path.join(PROJECT_ROOT, "package.json")
    if os.path.exists(pkg_json_path):
        # Vérifie si tsc ou npm run build est disponible
        code, tsc_out, _ = run_cmd(["npx", "--no-install", "tsc", "--noEmit"])
        if code == 0:
            exec_results.append(("Vérification TypeScript", "✅ 0 erreur de type", True))
        else:
            exec_results.append(("Vérification TypeScript", "⚠️ Erreurs de compilation TS", False))
            warnings.append("Des erreurs TypeScript ont été détectées (lance 'npx tsc' pour voir les détails).")

    return {"details": exec_results, "warnings": warnings, "errors": errors}

# =============================================================================
# 3. CONTRÔLE DES TERRITOIRES D'AGENTS ("Vérif si tout est nickel")
# =============================================================================
def check_agent_boundaries():
    boundary_results = []
    warnings = []
    errors = []

    code, role_num, _ = run_cmd(["git", "config", "user.role"])
    role_num = role_num or "Non configuré"

    # Vérification des règles de territoire
    FORBIDDEN_PATHS = {
        "1": [], # Lead Architect peut toucher à la racine et aux types
        "2": ["project/client/src/components/", "project/client/src/pages/"], # Backend ne doit pas toucher UI
        "3": ["project/server/src/api/", "project/server/src/services/"],     # UI ne doit pas toucher Back
        "4": ["project/client/src/components/ui/"],                           # App ne doit pas redéfinir les composants UI de base
        "5": ["project/client/"],                                             # AI ne touche pas au Front
        "6": []
    }

    forbidden = FORBIDDEN_PATHS.get(role_num, [])
    code, status_out, _ = run_cmd(["git", "status", "--porcelain"])
    trespassing = []

    if status_out and forbidden:
        for line in status_out.splitlines():
            line = line.strip()
            if line:
                parts = line.split(maxsplit=1)
                if len(parts) == 2:
                    fpath = parts[1]
                    for forb in forbidden:
                        if fpath.startswith(forb):
                            trespassing.append(fpath)

    if trespassing:
        boundary_results.append(("Respect des Territoires", f"⚠️ Débordement détecté sur : {', '.join(trespassing)}", False))
        warnings.append(f"Attention Rôle {role_num} : Tu as modifié des fichiers hors de ton périmètre ({', '.join(trespassing)}). Risque de conflit avec un autre agent !")
    else:
        boundary_results.append(("Respect des Territoires", f"✅ Rôle {role_num} respecte son bac à sable", True))

    # Vérification d'intégrité des fichiers sanctuaires (skills/, scripts/, *.sh)
    SANCTUARY_PREFIXES = [
        "skills/",
        "agent-configs/",
        "TEAM_PLAYBOOK.md",
        "MULTI_PC_SYNC.md",
        "VCA2_STRATEGY.md",
        "scripts/",
        "sync/sync_engine.py",
    ]
    sanctuary_altered = []
    if status_out:
        for line in status_out.splitlines():
            line = line.strip()
            if line:
                parts = line.split(maxsplit=1)
                if len(parts) == 2:
                    fpath = parts[1]
                    if any(fpath.startswith(p) for p in SANCTUARY_PREFIXES) or (fpath.endswith(".sh") and "/" not in fpath):
                        sanctuary_altered.append(fpath)

    if sanctuary_altered:
        boundary_results.append(("Sécurité Skills & Socle", f"🛑 Altération détectée : {', '.join(sanctuary_altered)}", False))
        warnings.append(f"ALERTE SÉCURITÉ : Fichiers sanctuaires modifiés localement ({', '.join(sanctuary_altered)}). Lance './protect.sh restore' pour les rétablir !")
    else:
        boundary_results.append(("Sécurité Skills & Socle", "✅ Skills et socle 100% protégés", True))

    return {"details": boundary_results, "warnings": warnings, "errors": errors, "role": role_num}

# =============================================================================
# 4. RAPPORT FINAL ET ENVOI DISCORD
# =============================================================================
def main():
    print("🔍 [INSPECTEUR VCA] Démarrage du contrôle complet Git & Exécution...\n")
    
    git_check = check_git_health()
    code_check = check_code_execution()
    bound_check = check_agent_boundaries()

    all_warnings = git_check["warnings"] + code_check["warnings"] + bound_check["warnings"]
    all_errors = git_check["errors"] + code_check["errors"] + bound_check["errors"]

    hostname = socket.gethostname()
    dev_name = run_cmd(["git", "config", "user.name"])[1] or "Développeur"
    commit_hash = run_cmd(["git", "rev-parse", "--short", "HEAD"])[1] or "-"

    # Évaluation Globale
    if all_errors:
        status_label = "ERREURS DÉTECTÉES (ATTENTION)"
        status_emoji = "❌"
        status_color = 16711680 # Rouge
    elif all_warnings:
        status_label = "FONCTIONNEL AVEC AVERTISSEMENTS"
        status_emoji = "⚠️"
        status_color = 16766720 # Jaune / Or
    else:
        status_label = "100% NICKEL — CODE & GIT PARFAITS"
        status_emoji = "🟢"
        status_color = 65280    # Vert

    # Affichage Terminal
    print("=" * 76)
    print(f" {status_emoji} BILAN DE SANTÉ DU PROJET : {status_label}")
    print("=" * 76)
    print(f"👤 Dev: {dev_name} | Rôle: {bound_check['role']} | Branche: {git_check.get('branch', 'main')} ({commit_hash})")
    print("-" * 76)

    print("📁 1. SANTÉ DU REPO GIT :")
    for label, val, ok in git_check["details"]:
        print(f"   {'✅' if ok else '⚠️'} {label.ljust(30)} : {val}")

    print("\n⚡ 2. EXÉCUTION DU CODE & SYNTAXE :")
    for label, val, ok in code_check["details"]:
        print(f"   {'✅' if ok else '⚠️'} {label.ljust(30)} : {val}")

    print("\n🛡️ 3. TERRITOIRE MULTI-AGENTS :")
    for label, val, ok in bound_check["details"]:
        print(f"   {'✅' if ok else '⚠️'} {label.ljust(30)} : {val}")

    print("-" * 76)
    if all_errors:
        print("❌ PROBLÈMES BLOQUANTS :")
        for e in all_errors:
            print(f"   • {e}")
    if all_warnings:
        print("⚠️  POINTS D'ATTENTION :")
        for w in all_warnings:
            print(f"   • {w}")
    print("=" * 76)

    # Envoi sur Discord Webhook Diagnostic
    diag_webhook = get_env_var("DISCORD_DIAGNOSTIC_WEBHOOK_URL") or get_env_var("DISCORD_WEBHOOK_URL")
    if diag_webhook:
        send_discord_report(diag_webhook, hostname, dev_name, bound_check["role"], git_check, code_check, bound_check, all_warnings, all_errors, status_label, status_emoji, status_color, commit_hash)

def send_discord_report(webhook_url, hostname, dev_name, role_num, git_check, code_check, bound_check, warnings, errors, status_label, emoji, color, commit_hash):
    git_summary = "\n".join([f"{'✅' if ok else '⚠️'} **{lbl} :** `{val}`" for lbl, val, ok in git_check["details"]])
    code_summary = "\n".join([f"{'✅' if ok else '⚠️'} **{lbl} :** `{val}`" for lbl, val, ok in code_check["details"]])
    bound_summary = "\n".join([f"{'✅' if ok else '⚠️'} **{lbl} :** `{val}`" for lbl, val, ok in bound_check["details"]])

    fields = [
        {
            "name": "👤 Développeur & Rôle",
            "value": f"**Dev :** `{dev_name}` • **Rôle :** `Agent {role_num}`\n**Machine :** `{hostname}` • **Commit :** `{commit_hash}`",
            "inline": False
        },
        {
            "name": "🌿 1. État Git & Synchronisation",
            "value": git_summary or "R.A.S.",
            "inline": False
        },
        {
            "name": "⚡ 2. Exécution du Code & Scripts",
            "value": code_summary or "R.A.S.",
            "inline": False
        },
        {
            "name": "🛡️ 3. Territoire & Isolation IA",
            "value": bound_summary or "R.A.S.",
            "inline": False
        }
    ]

    if errors:
        fields.append({
            "name": "❌ Erreurs critiques à corriger",
            "value": "\n".join([f"• {e}" for e in errors[:5]]),
            "inline": False
        })
    elif warnings:
        fields.append({
            "name": "⚠️ Alertes & Recommandations",
            "value": "\n".join([f"• {w}" for w in warnings[:5]]),
            "inline": False
        })

    payload = {
        "username": f"VCA Code Inspector • Agent {role_num}",
        "embeds": [
            {
                "title": f"{emoji} Bilan Projet : {status_label}",
                "description": f"Vérification Git & Exécution lancée le `{datetime.now().strftime('%d/%m/%Y à %H:%M:%S')}`",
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
            headers={"Content-Type": "application/json", "User-Agent": "VCA-CodeInspector"}
        )
        res = urllib.request.urlopen(req, timeout=5)
        if res.status in (200, 204):
            print("🚀 Rapport Git & Santé d'exécution posté sur Discord avec succès !")
    except Exception as e:
        print(f"Erreur d'envoi Discord : {e}")

if __name__ == "__main__":
    main()
