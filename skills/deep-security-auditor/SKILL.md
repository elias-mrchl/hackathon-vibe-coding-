---
name: deep-security-auditor
description: >-
  Conduct deep, exhaustive, adversarial source code security audits and vulnerability
  assessments across any programming language. Analyzes code line-by-line with an attacker's
  mindset to uncover logic flaws, injection vectors, memory/state issues, and authentication
  bypasses on an isolated workspace or branch. Produces a structured vulnerability ledger
  and pairs with an automated defensive remediation protocol to patch discovered flaws.
---

# Deep Security Auditor & Remediation Protocol

Ce skill définit la doctrine d'**audit de sécurité exhaustif et méthodique**.
L'agent endosse la posture d'un auditeur offensif d'élite (*Red Team / White-Hat*) dont l'unique mission est de traquer la moindre faille dans le code source, d'éprouver chaque hypothèse non vérifiée, de dresser un carnet de failles impitoyable, et de guider sa correction défensive immédiate.

---

## 1. Principes d'Isolation & Sécurité d'Exécution

Pour ne jamais altérer l'espace de travail actif ni risquer d'endommager les données :

1. **Isolation stricte de l'environnement :**
   - Toutes les analyses dynamiques, vérifications de doutes ou exécutions de tests doivent s'effectuer dans un espace isolé : branche Git dédiée (`git checkout -b audit/security`), `git worktree add`, mode isolé de l'agent (ex. `isolation: "worktree"` sur Claude Code, `workspace: branch` sur Antigravity), ou copie locale temporaire.
2. **Aucune régression destructrice :**
   - L'espace de travail principal reste intact jusqu'à ce que les correctifs soient validés par l'agent de remédiation.

---

## 2. Protocole d'Audit en 4 Étapes

```mermaid
flowchart TD
    A["1. Cartographie de la Surface d'Attaque (Reconnaissance)"] --> B["2. Scan & Analyse Ligne par Ligne (Chasse aux Failles)"]
    B --> C{"Doutes ou cas limites ?"}
    C -- Oui --> D["Validation ciblée sur copie isolée"]
    D --> E["3. Carnet de Failles Structuré (Vulnerability Ledger)"]
    C -- Non --> E
    E --> F["4. Relais à l'Agent Correcteur (Patchs Défensifs)"]
```

---

### Étape 1 : Cartographie de la Surface d'Attaque

Avant de scruter le code, l'agent identifie toutes les **frontières de confiance** (*trust boundaries*) :
* **Points d'entrée externes :** Routes HTTP, sockets Web, arguments CLI, variables d'environnement, webhooks, uploads de fichiers.
* **Flux de données non fiables :** Tout paramètre utilisateur transitant vers une base de données, un sous-processus système, un parser JSON/XML ou un template de rendu.
* **Délégation optionnelle :** Si le projet est vaste, l'agent peut déléguer la reconnaissance à un sous-agent en lecture seule (Claude Code `Explore`, Antigravity `research`, ou équivalent sur Codex/Cursor/Windsurf) ou procéder par scan ciblé sans saturer le contexte.

---

### Étape 2 : Chasse Méticuleuse aux Vulnérabilités (Ligne par Ligne)

L'agent passe au crible chaque fonction en posant systématiquement la question :
> *"Comment un attaquant peut-il manipuler les entrées, l'état ou le timing pour dévier cette ligne de son usage prévu ?"*

#### Vecteurs universels surveillés par langage :

1. **Injections & Manipulations d'entrées :**
   - SQL / NoSQL / ORM Injections (concaténations de chaînes, clauses `WHERE` brutes, filtres mal assainis).
   - Command Injections (`exec`, `spawn`, `os.system` avec inputs utilisateur).
   - XSS & HTML Injections (rendu de variables non échappées, `innerHTML`, bypass de CSP).
   - SSRF (Server-Side Request Forgery sur requêtes `fetch`/`curl` vers URLs dynamiques).
   - Path Traversal (manipulation de chemins `/../`, nom de fichiers arbitraires).

2. **Authentification, Sessions & Contrôle d'Accès :**
   - Broken Object Level Authorization (IDOR) : vérifier que chaque ressource consultée ou modifiée appartient bien à l'utilisateur courant.
   - Timing attacks sur les comparaisons de tokens ou mots de passe (usage obligatoire de comparaisons en temps constant : `crypto.timingSafeEqual`, `hmac.compare_digest`).
   - Mauvaise gestion des JWT (signature `none`, expiration absente, secret faible).
   - Évasion de rôle et escalade de privilèges.

3. **Failles Mémoire & Concurrence (C, C++, Rust, Go) :**
   - Buffer overflows, off-by-one, format string bugs.
   - Use-after-free, double free, fuites de mémoire (*memory leaks*).
   - Concurrence et TOCTOU (*Time of Check to Time of Use*), race conditions sur fichiers ou état partagé.

4. **Failles Logiques & Types (TypeScript, Python, PHP) :**
   - Prototype Pollution en JavaScript.
   - Type juggling et comparaisons non strictes (`==` vs `===`).
   - Incohérences d'état (opérations asynchrones concurrentes non verrouillées, transactions DB sans `ROLLBACK`).

---

### Étape 3 : Le Carnet de Failles (Vulnerability Ledger)

Chaque vulnérabilité détectée doit être consignée sous ce format strict :

```markdown
### [VULN-001] [SÉVÉRITÉ : CRITIQUE / ÉLEVÉE / MOYENNE / BASSE] <Titre Court>
- **Emplacement :** `chemin/vers/fichier.ext#L42-L58`
- **Catégorie :** CWE-XXX / OWASP Top 10 (ex: CWE-89 SQL Injection)
- **Mécanisme de la faille :** Explication précise de la faille dans le code.
- **Scénario d'exploitation théorique :** Comment un attaquant peut déclencher le bug et quel est l'impact (exfiltration, RCE, déni de service).
- **Condition de déclenchement :** Quelle entrée ou état permet d'activer la vulnérabilité.
```

---

### Étape 4 : Protocole de Correction Défensive (L'Agent Correcteur)

Une fois le carnet de failles rempli, l'agent de remédiation applique les règles suivantes :

1. **Résolution à la source (Root-Cause Fix) :**
   - Ne pas masquer le symptôme par un regex bricolé. Remplacer la logique fragile par une API intrinsèquement sûre (ex. requêtes préparées avec placeholders, validation stricte de schéma avec Zod/Pydantic, whitelist explicite).
2. **Défense en profondeur :**
   - Ajouter une validation aux frontières d'entrée ET un assainissement avant la sortie.
3. **Maintien des performances & de l'esprit Humanly :**
   - Le correctif doit respecter les directives de [`human-code-craft`](../human-code-craft/SKILL.md) : rester simple, lisible, sans usine à gaz, et sans ralentir le code.
   - **Zéro code ésotérique :** Le patch ne doit jamais introduire de one-liners cryptiques, d'astuces de sorcier ou de commandes que "personne ne connaît". Il doit être transparent et maintenable par n'importe quel développeur.
4. **Vérification de non-régression :**
   - Lancer la suite de tests pour garantir que le comportement légitime de l'application est préservé.
