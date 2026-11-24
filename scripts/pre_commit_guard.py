#!/usr/bin/env python3
"""
pre_commit_guard.py — Bouclier de Protection des Fichiers Sanctuaires (VCA II)
Empêche formellement les IAs de modifier ou corrompre les skills, les scripts
d'infrastructure, les configurations d'agents et les playbooks de l'équipe.
"""

import sys
import subprocess
import os

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Liste des préfixes et fichiers sanctuaires STRICTEMENT INTERDITS à la modification par les IAs
SANCTUARY_PREFIXES = [
    "skills/",
    "agent-configs/",
    "TEAM_PLAYBOOK.md",
    "MULTI_PC_SYNC.md",
    "VCA2_STRATEGY.md",
    "scripts/",
    "sync/sync_engine.py",
]

def is_sanctuary_file(filepath):
    # Fichiers dans les sous-dossiers protégés
    for prefix in SANCTUARY_PREFIXES:
        if filepath.startswith(prefix):
            return True
    # Scripts root *.sh
    if filepath.endswith(".sh") and "/" not in filepath:
        return True
    return False

def main():
    # Dérogation exceptionnelle si la variable ALLOW_INFRA_EDIT est activée
    if os.environ.get("ALLOW_INFRA_EDIT") == "1":
        sys.exit(0)

    res = subprocess.run(
        ["git", "diff", "--cached", "--name-only"],
        cwd=PROJECT_ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )

    if res.returncode != 0:
        sys.exit(0)

    staged_files = [f.strip() for f in res.stdout.splitlines() if f.strip()]
    violations = [f for f in staged_files if is_sanctuary_file(f)]

    if violations:
        print("\n" + "=" * 78, file=sys.stderr)
        print(" 🛑 [SÉCURITÉ VCA II] COMMIT BLOQUÉ : TENTATIVE D'ALTÉRATION DU SOCLE !", file=sys.stderr)
        print("=" * 78, file=sys.stderr)
        print("Une IA (ou un commit local) tente de modifier des fichiers d'infrastructure sanctuarisés :\n", file=sys.stderr)
        for v in violations:
            print(f"   🔒 {v}", file=sys.stderr)
        print("\n⚠️  POURQUOI CE BLOCAGE ?", file=sys.stderr)
        print("   Les skills (skills/), les scripts d'outillage (scripts/, *.sh) et les playbooks", file=sys.stderr)
        print("   sont le moteur commun de l'équipe de 6. Les IAs ne doivent JAMAIS y toucher.", file=sys.stderr)
        print("   Tout le code métier doit être produit EXCLUSIVEMENT dans 'project/'.\n", file=sys.stderr)
        print("💡 COMMENT RÉSOUDRE CE PROBLÈME :", file=sys.stderr)
        print("   1. Pour restaurer le fichier protégé d'origine :", file=sys.stderr)
        for v in violations[:3]:
            print(f"      git checkout HEAD -- {v}", file=sys.stderr)
        if len(violations) > 3:
            print(f"      ...", file=sys.stderr)
        print("\n   2. (Dérogation exceptionnelle Lead Architect uniquement) :", file=sys.stderr)
        print("      git commit --no-verify\n", file=sys.stderr)
        print("=" * 78 + "\n", file=sys.stderr)
        sys.exit(1)

    sys.exit(0)

if __name__ == "__main__":
    main()
