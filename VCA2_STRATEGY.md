# 🏆 STRATÉGIE DE VICTOIRE — VIBE CODING ARENA II (EURATECHNOLOGIES)

> **Événement** : Vibe Coding Arena II (VCA 2)  
> **Lieu** : EuraTechnologies, Lille  
> **Format** : 32h non-stop (Samedi 09h00 → Dimanche 17h00)  
> **Participants** : 300 personnes  
> **Enjeu** : 5 000 € de cash prizes (1er: 3 000 €, 2e: 1 500 €, 3e: 500 €)

---

## 🎯 La Grille de Notation Officielle (25 Points)

D'après l'**Article 6.2 du Règlement Officiel VCA 2**, chaque critère pèse 5 points :

| Critère | Poids | Rôle IA Responsable | Ce que le jury veut voir |
|---|---|---|---|
| **1. Idée & Pertinence du Problème** | 5 pts | Tous + Rôle 1 & 6 | Un vrai "pain point", pas un énième wrapper ChatGPT sans valeur ajoutée. |
| **2. Qualité & Fonctionnalité du MVP** | 5 pts | **Rôle 2 (Back) + Rôle 5 (AI)** | Un produit qui MARCHE en direct (critère #1 de départage en cas d'égalité !). |
| **3. Qualité de la Démonstration** | 5 pts | **Rôle 6 (QA & Demo)** | Démo fluide, sans bug, data de test ultra-crédible (critère #2 de départage !). |
| **4. Qualité du Pitch** | 5 pts | **Rôle 6 + Pitcher** | Punchy, respect du chrono, storytelling fort. |
| **5. Design & Expérience Utilisateur (UX)** | 5 pts | **Rôle 3 (UI) + Rôle 4 (Flows)** | Look professionnel, animations subtiles, responsive, zéro effet "AI slop". |

> ⚠️ **Règle de départage officielle (Art 6.2 bis)** : En cas d'égalité de points, le gagnant est choisi d'abord sur la **Qualité du MVP**, puis sur la **Qualité de la Démo**. L'exécution technique et la démo en live font gagner le concours !

---

## ⚔️ Le Système de Tournoi : Battles 1v1 & Repêchage

La VCA 2 se joue comme un tournoi d'arcade (Street Fighter) :

1. **Manche 1 (Dimanche matin)** : **Battles en duel 1 contre 1**.
   - Vous affrontez une autre équipe tirée au sort devant un jury de battle.
   - Les jurés votent immédiatement. Le gagnant du duel passe en finale.
   - **Repêchage** : Si vous perdez votre duel, les meilleurs perdants au score global sont repêchés pour la finale !
2. **Clôture des Dév (Dimanche 14h00 PILE - Art 5.2 bis)** :
   - Le chef d'équipe envoie un mail à `vca@euratechnologies.com` avec le lien du MVP et la vidéo de démo.
   - **Version figée** : Toute modification après 14h00 est interdite et disqualifiante.
3. **Manche 2 (Dimanche après-midi)** : **Le Grand Jury Final**.
   - Présentation sur scène / devant le jury final avec la version figée.

---

## 🚨 Les 3 Pièges d'EuraTechnologies & Comment les Déjouer

### 1. Le Wi-Fi saturé (300 hackers + IA)
- **Le risque** : 300 personnes qui bombardent OpenAI, Claude ou Gemini sur le même Wi-Fi. Le réseau ralentit ou saute pendant votre démo en duel.
- **La parade (Rôle 5 & 6)** : Le mode **Failsafe Offline** (`MOCK_AI=true`). Si l'API ou le Wi-Fi rame plus de 3 secondes, l'application bascule automatiquement sur une réponse de démo parfaite préenregistrée. Vous ne vous ferez jamais humilier par une "Error 504 Gateway Timeout" devant le jury.

### 2. Le Crash de 13h55
- **Le risque** : À 13h50, quelqu'un push un dernier commit qui casse le build de production Vercel. À 14h00, l'app est morte.
- **La parade (Rôle 6)** : **Code Freeze technique à 12h30**. À partir de 12h30, interdiction d'ajouter des features. On ne fait que tester le flow de démo, vérifier le déploiement et envoyer le mail à 13h30 tranquillement.

### 3. La Battle du Dimanche Matin
- **Le risque** : Avoir un MVP qui n'est prévu pour marcher qu'à 13h59, et se faire éliminer dès le duel du matin.
- **La parade (Rôle 1 & 4)** : Dès le samedi soir, le "Happy Path" (le chemin principal de la démo) doit être jouable de bout en bout, même avec des mocks partiels.

---

## ⏱️ Timeline Optimale des 32 Heures (Samedi 09h00 → Dimanche 17h00)

```
SAMEDI 09h00 - 10h00 : Kick-off, Rôles & Contrats
  ├── Rôle 1 : Init du repo, packages, types de base dans contracts/
  ├── Rôle 3 : Init Tailwind, composants UI de base (boutons, cards, shell)
  ├── Rôle 6 : Init repo Vercel/Docker (Day 0 Deploy actif avant 12h00 !)
  └── Équipe : Choix du sujet en fonction des 5 critères (Problème fort + Wow factor)

SAMEDI 10h00 - 18h00 : Sprint Parallèle 100% Découplé
  ├── Rôle 2 : Routes d'API Backend
  ├── Rôle 3 & 4 : Landing page + Pages de l'application (sur mocks)
  ├── Rôle 5 : Prompt engineering, SDK Gemini/LLM, tests des sorties JSON
  └── Rôle 6 : Script de Seed de données riches + surveillance du build

SAMEDI 18h00 - 22h00 : Premier Raccordement (Milestone "V1 Jouable")
  ├── Désactivation progressive des mocks : le Frontend appelle le vrai Backend
  ├── Test du flow principal
  └── Ajustements des prompts IA

DIMANCHE 00h00 - 09h00 : Nuit / Polish & Features Avancées
  ├── Rôle 3 & 4 : Finitions design, animations, micro-interactions (les 5 pts UX)
  ├── Rôle 5 : Amélioration de la pertinence des réponses IA
  └── Rôle 6 : Préparation des slides de pitch et du script de démo

DIMANCHE 09h30 - 12h00 : MANCHE 1 (LES BATTLES DUEL 1v1)
  ├── Démonstration du MVP en état d'avancement
  └── Qualification directe ou sécurisation du repêchage

DIMANCHE 12h30 : CODE FREEZE TECHNIQUE
  ├── Rôle 6 : Test de smoke final sur l'URL de prod Vercel
  └── Rôle 1 : Envoi du mail de dépôt officiel à vca@euratechnologies.com avant 14h00

DIMANCHE 14h30 - 17h00 : FINALE GRAND JURY & REMISE DES PRIX 🏆
```
