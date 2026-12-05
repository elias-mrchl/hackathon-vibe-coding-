---
name: human-code-craft
description: >-
  Inspect, enforce, and refactor code across all programming languages (TypeScript/JS,
  Python, Go, C/C++, Rust, etc.) to ensure it looks and feels like it was written
  by a thoughtful, highly capable human developer ("un bon développeur est un grand
  flemmard"). Eliminates AI-generated slop, excessive enterprise abstractions, robotic
  naming, and redundant comments while strictly preserving algorithmic performance
  and optimization. Use during code reviews, before finalizing code changes, or when
  asked to write simple, idiomatic, human code.
---

# Humanly Code Craft — Le Code Artisanal & Efficace

Un bon développeur est un **grand flemmard efficace** : il écrit du code simple, direct, lisible en 5 secondes, optimisé, et refuse de s'encombrer d'usines à gaz inutiles.

Ce skill définit la doctrine **Humanly** pour le code : bannir le code "IA slop" (artificiel, verbeux, sur-architecturé) tout en garantissant une performance maximale et sans régression.

---

## 1. Principes Fondamentaux ("Le Flemmard Efficace")

1. **Simplicité radicale :** La meilleure ligne de code est celle qu'on n'a pas besoin d'écrire. Utilise les fonctionnalités natives du langage et de la bibliothèque standard au lieu d'inventer des wrappers maison.
2. **Lisibilité instantanée :** Tout développeur ouvrant le fichier doit comprendre le flux d'exécution en moins de 10 secondes.
3. **Zéro régression de performance :** La simplification du code **ne doit jamais dégrader** la complexité algorithmique ($O(n)$, $O(1)$) ni la vitesse d'exécution. Si une optimisation bas-niveau est nécessaire (cache, buffer, lookup table), on la garde, mais on nettoie tout le superflu autour.
4. **Zéro code ou commande ésotérique ("Que personne ne connaît") :** Un bon dev ne fait pas de zèle avec des one-liners alambiqués ou des commandes aux flags obscurs que personne ne connaît. Si une ligne nécessite d'ouvrir 3 documentations de compilateur pour être déchiffrée, elle doit être écrite de manière simple, standard et idiomatique.
5. **Interconnexion avec l'écosystème Humanly :**
   - Pour le Web & UI : appliquer strictement [anti-slop-frontend-design](../anti-slop-frontend-design/SKILL.md).
   - Pour le C & système : appliquer strictement [epitech-c-coding-style](../epitech-c-coding-style/SKILL.md).
   - Pour les présentations & slides : appliquer [anti-slop-presentations](../anti-slop-presentations/SKILL.md).

---

## 2. Traque & Élimination du "Code IA Slop"

### A. Bannir le nommage robotique
Les IA ont tendance à inventer des noms de variables interminables et pompeux. Un humain privilégie la clarté concise en fonction du contexte local.

| ❌ Nommage Robotique IA (Banni) | ✅ Nommage Humain Idiomatique |
| :--- | :--- |
| `current_user_authentication_credential_record` | `user`, `auth`, `creds` |
| `is_operation_execution_successful_boolean_flag` | `ok`, `is_valid`, `success` |
| `retrieved_database_query_result_array_collection` | `rows`, `items`, `results` |
| `temporary_iteration_counter_index_variable` | `i`, `idx`, `n` |
| `handle_primary_submit_button_click_event_action()` | `onSubmit()`, `handleSubmit()` |
| `process_and_sanitize_incoming_request_payload()` | `parsePayload()`, `sanitize()` |

**Règle de scope :** Plus le scope d'une variable est réduit (ex. une boucle de 3 lignes), plus son nom doit être court (`i`, `val`, `el`, `err`). Réserve les noms descriptifs de 2-3 mots aux structures de données globales et à l'API publique.

---

### B. Bannir la sur-ingénierie et l'"Abstractite Aiguë"
- **Pas d'usines à interfaces :** Ne crée pas `IUserFactoryProviderService` pour instancier un objet simple.
- **Pas de classes superflues :** En TypeScript ou Python, si une fonction pure de 10 lignes suffit, n'encapsule pas la logique dans une classe singleton avec 4 couches de getters/setters.
- **Pas de micro-découpage artificiel :** Ne découpe pas une logique cohérente de 15 lignes en 6 mini-fonctions de 2 lignes ("clean code" mal compris). Regroupe ce qui s'exécute ensemble.
- **Flux de contrôle linéaire (Early Returns) :** Évite les pyramides de `if` imbriqués. Gère les erreurs dès le début et sors rapidement :
  ```typescript
  // ❌ Pyramide IA
  if (user) {
    if (user.isActive) {
      if (token) {
        return process(user, token);
      }
    }
  }

  // ✅ Humain & direct
  if (!user || !user.isActive || !token) return null;
  return process(user, token);
  ```

---

### C. Bannir les commentaires robotiques évidents
Ne jamais écrire de commentaires qui répètent le code.
```typescript
// ❌ Commentaire IA inutile
// Incrémente le compteur de 1
count++;

// Récupère l'utilisateur par son identifiant
function getUserById(id: string) { ... }

// ✅ Commentaire Humain (uniquement sur le "POURQUOI", pas le "QUOI")
// Timeout fixé à 200ms car le webhook Stripe drop les connexions au-delà
const STRIPE_TIMEOUT_MS = 200;
```

---

### D. Furtivité Absolue & Zéro-Watermark (Camouflage & Zéro "Spotted")
Le but d'Humanly est de camoufler à 100% l'intervention de l'IA. Rien ne doit trahir le passage d'un prompt ou d'un agent.
- **Interdiction formelle de citer les directives :** Ne JAMAIS écrire les termes `Humanly`, `Anti-Slop`, `anti-slop`, `AI`, `Prompt`, ou le nom d'un skill dans un fichier de code, un commentaire, une classe CSS, un nom de variable ou un commit.
- **Interdiction des bannières ASCII :** Bannir strictement les en-têtes décoratifs du type `/* ==================== */` ou `// --------------------`.
- **Mode silencieux obligatoire :** Le code applique les principes dans son architecture, mais **sans jamais annoncer qu'il les applique**. Tout commentaire résiduel doit être discret, 100% technique et ressembler à ce qu'un dev local écrirait naturellement.

---

### E. Bannir le code cryptique et les commandes obscures ("Que personne ne connaît")
Les IA ont tendance à compenser par une fausse sophistication : one-liners monstrueux de 120 caractères, astuces de bitwise là où un simple booléen suffit, regex insondables sans décomposition, ou commandes shell truffées de flags exotiques. C'est l'opposé du bon développeur pragmatique.

- **Commandes shell accessibles & universelles :** N'utilise que des commandes standard (`grep`, `find`, `curl`, `awk '{print $1}'`, `sed`, `sort`, `uniq`, `tar`) avec des options courantes. Pas de pipelines obscurs de 6 commandes introuvables que personne ne sait relire ou adapter.
- **Code compréhensible par tous :** Privilégie toujours la forme la plus directe et idiomatique du langage. Si 3 lignes simples et explicites évitent un one-liner cryptique que "personne ne connaît", choisis les 3 lignes.
- **Zéro fausse sophistication :** Pas de bitwise hacks obscurs, pas de ternaires triplement imbriqués, pas de métaprogrammation alambiquée quand une fonction pure normale fait le travail.

---

## 3. Le Protocole de Vérification en Deux Passes

L'agent Humanly opère en **deux temps** sur chaque modification de code :

### Passe 1 : Contrôle Continu (Au fil de l'eau)
Pendant l'écriture du code :
- Choisir les abstractions les plus simples et performantes.
- Utiliser la syntaxe idiomatique du langage (ex: list comprehensions en Python, destructuring en TS, pattern matching en Rust).

### Passe 2 : Le "Final Humanly Pass" (Avant validation finale)
Avant de considérer une tâche comme achevée, inspecter les fichiers modifiés avec cette grille :

1. **Test du miroir humain :** *"Est-ce qu'un développeur humain expérimenté et pragmatique écrirait ce fichier comme ça ?"*
   - Si ça ressemble à un template généré par IA : simplifier et épurer.
2. **Test du flemmard :** *"Y a-t-il 30% de lignes de code superflues qu'on peut supprimer sans rien casser ?"*
   - Supprimer le code mort, les variables intermédiaires inutiles, les types redondants.
3. **Garantie de performance :** *"Est-ce que cette version simplifiée est AU MOINS aussi rapide et économe en mémoire ?"*
   - Vérifier l'absence d'allocations inutiles ou de complexité $O(n^2)$ masquée.

---

## 4. Exemple Avant / Après

### ❌ Code IA Slop (Typique)
```typescript
class UserAuthenticationPayloadProcessorService {
  private userCredentialsDataRecord: UserCredentialsInterface | null = null;

  public executeUserAuthenticationVerificationProcess(
    incomingUserCredentialsData: UserCredentialsInterface
  ): boolean {
    // Vérifie si les identifiants existent
    if (incomingUserCredentialsData !== null && incomingUserCredentialsData !== undefined) {
      this.userCredentialsDataRecord = incomingUserCredentialsData;
      const isEmailValidFlag: boolean = this.validateUserEmailAddressFormatString(
        this.userCredentialsDataRecord.userEmailAddressString
      );
      if (isEmailValidFlag === true) {
        return true;
      } else {
        return false;
      }
    }
    return false;
  }

  private validateUserEmailAddressFormatString(emailStringValue: string): boolean {
    return emailStringValue.includes("@");
  }
}
```

### ✅ Code Humanly (Simple, percutant, optimisé)
```typescript
interface UserCredentials {
  email: string;
  token?: string;
}

export function isValidAuth(creds?: UserCredentials): boolean {
  if (!creds?.email) return false;
  return creds.email.includes("@");
}
```
*Gain : 30 lignes supprimées, zéro allocation de classe, performance maximale, lisibilité en un coup d'œil.*
