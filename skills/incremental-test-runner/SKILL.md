---
name: incremental-test-runner
description: >-
  Execute incremental, methodical unit testing with target coverage goals across any
  programming language (TypeScript/JS, Python, C/C++, Go, Rust, etc.). Starts with
  all possible simple, concise one-line tests, measures coverage using standard tools
  (c8, Vitest, Jest, pytest-cov, gcov, etc.), and progressively climbs in complexity
  (edge cases, error branches) until reaching the target coverage plus a 5% safety buffer.
  Always outputs a structured coverage report table.
---

# Incremental Test Runner — Le Testeur de Couverture Méthodique

Ce skill définit le protocole du **Testeur Incrémental**. 
Sa mission : atteindre le pourcentage de couverture de code (*test coverage*) demandé avec le code de test le plus lisible, maintenable et économe possible, sans jamais surcharger la suite de tests inutilement.

---

## 1. La Règle d'Or : L'Incrémentation Paliers par Paliers

Ne jamais écrire des tests complexes, lourds ou des mocks géants dès le premier jet.
L'agent procède toujours par vagues successives, du plus évident au plus subtil, avec un arrêt dès que le score visé est dépassé de **+5%**.

```mermaid
flowchart TD
    A["Objectif reçu : X% de couverture"] --> B["Palier 1 : Tous les tests simples & évidents en 1 ligne"]
    B --> C["Mesure du coverage (c8, pytest-cov, gcov...)"]
    C --> D{"Couverture >= X + 5% ?"}
    D -- Oui --> E["Arrêt immédiat & Génération du Tableau de Synthèse"]
    D -- Non --> F["Palier 2 : Cas limites évidents (0, '', null, limites)"]
    F --> C
    D -- Encore Non --> G["Palier 3 : Branches d'erreurs, exceptions, mocks ciblés"]
    G --> C
```

---

## 2. Déroulé du Protocole en 4 Étapes

### Étape 1 : Détection de la Stack & Outil de Couverture
L'agent inspecte le projet et sélectionne l'outil natif ou existant :

| Écosystème | Framework de Test | Outil de Couverture standard | Commande de mesure |
| :--- | :--- | :--- | :--- |
| **Node / TS** | Vitest | V8 (`@vitest/coverage-v8`) | `npx vitest run --coverage` |
| **Node / TS** | Jest | c8 ou Istanbul | `npx jest --coverage` / `npx c8 npm test` |
| **Python** | Pytest / unittest | pytest-cov / coverage | `pytest --cov=src --cov-report=term-missing` (ou `coverage run -m unittest`) |
| **C / C++** | Criterion / Unity / assert | gcov / lcov / gcovr | `make coverage` / `gcovr -r .` |
| **Go** | go test | go cover | `go test -coverprofile=coverage.out ./...` |
| **Rust** | cargo test | cargo-tarpaulin / llvm-cov | `cargo tarpaulin` |

> **Compatibilité multi-agents :** Exécuter les commandes directement via l'outil terminal/shell de l'agent (Claude Code, Cursor, Windsurf, Codex, Gemini CLI, Antigravity). Si aucun plugin de couverture n'est installé, utiliser l'outil natif disponible (ex. `python3 -m trace --count`, `gcov`) sans installer de dépendances lourdes non demandées.

---

### Étape 2 : Palier 1 — Les Tests Simples en Une Ligne (Sanity & Cas Nominaux)
Avant d'écrire le moindre mock sophistiqué, l'agent écrit **tous les tests unitaires simples possibles** :
- Instanciation d'une classe ou appel de fonction avec les arguments par défaut.
- Vérification des valeurs de retour directes ou constantes.
- Cas nominaux sans effet de bord (les "happy paths" évidents).
- Un test = 1 à 3 lignes maximum, clair et sans ambiguïté.

**Mesure intermédiaire :** L'agent lance la commande de couverture.
- Si le coverage atteint `Objectif + 5%`, **il s'arrête immédiatement**. Pas de superflu.

---

### Étape 3 : Palier 2 & 3 — L'Ascension Progressive (Edge Cases & Erreurs)
Si la couverture est insuffisante :
1. **Identifier précisément les lignes et branches non couvertes** grâce au rapport du terminal (`uncovered line numbers`).
2. **Ajouter les cas limites simples (Edge cases) :**
   - Entrées vides (`""`, `[]`, `{}`), valeurs zéro ou négatives (`0`, `-1`).
   - Valeurs `null`, `undefined` ou types inattendus.
   - Bornes limites ($n=0$, $n=1$, $MAX\_INT$).
3. **Ajouter les branches d'exception (si nécessaire) :**
   - Levée d'exceptions (`throw new Error()`), retours d'erreurs HTTP (`400`, `404`, `500`).
   - Mocks légers et ciblés pour les appels réseau ou base de données.
4. **Re-mesurer** jusqu'à franchir la barre : $\text{Couverture Réelle} \ge \text{Couverture Cible} + 5\%$.

---

### Étape 4 : Le Tableau Récapitulatif de Couverture (Obligatoire)

Pour chaque fichier de test créé ou mis à jour, l'agent présente obligatoirement le tableau final sous ce format :

```markdown
### 📊 Bilan de Couverture des Tests

- **Cible demandée :** 80%
- **Objectif sécurisé (+5%) :** 85%
- **Commande exécutée :** `npx vitest run --coverage`

| Fichier Source | % Lignes | % Branches | % Fonctions | Statut |
| :--- | :---: | :---: | :---: | :---: |
| `src/auth/jwt.ts` | 92.4% | 88.0% | 100.0% | ✅ Validé (+7.4%) |
| `src/utils/sanitize.ts` | 100.0% | 95.2% | 100.0% | ✅ Validé (+15.2%) |
| **Total Global** | **89.6%** | **86.4%** | **95.0%** | **✅ Objectif atteint** |
```

---

## 3. Conformité avec la doctrine Humanly ([`human-code-craft`](../human-code-craft/SKILL.md))

Les fichiers de tests doivent respecter les mêmes règles d'artisanat que le code de production :
- **Pas de nommage robotique :** Préférer `test("returns null when user id is missing")` plutôt que `test_should_return_null_when_user_identification_token_is_not_present()`.
- **Pas de mocks géants de 60 lignes :** N'émuler que la propriété ou la méthode strictement nécessaire pour le test.
- **Assertions lisibles & commandes standard (Zéro code ésotérique) :** Un test valide une intention précise avec des assertions simples et directes (`expect(val).toBe(...)`). Ne jamais recourir à des matchers obscurs ou des commandes de test aux flags incompréhensibles que "personne ne connaît". Tout test doit être réparable en 30 secondes par n'importe quel développeur.
