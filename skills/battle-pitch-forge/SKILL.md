---
name: battle-pitch-forge
description: Guide et support de présentation interactif pour remporter les duels 1v1 (3:00 chrono) et la Grande Finale de la Vibe Coding Arena II. Calibré pile sur les 5 critères officiels du jury (25 pts).
---

# 🎤 Battle Pitch Forge — Le Scénariste & Support de Duel 1v1

> **Objectif** : Transformer votre code en une victoire éclatante devant le jury de la VCA II avec un pitch millimétré à la seconde près, un chrono interactif et un prompteur intégré.

---

## ⚡ Pourquoi ce Skill fait Gagner les 5 000 € ?

Dans le règlement officiel (Article 6.2 bis) :
1. **Le Départage n°1** est la **Fonctionnalité du MVP** (5 pts).
2. **Le Départage n°2** est la **Qualité de la Démonstration** (5 pts).
3. **Le temps est impitoyable** : Dimanche matin à 09h30, vous passez en duel 1v1. À 3:00 pile, le jury coupe le micro !

---

## 🚀 Utilisation Immédiate

Lancez le deck de présentation interactif à la racine du projet :

```bash
./pitch.sh
# ou
npm run pitch
```

### Raccourcis Clavier du Pitch :
- **Barre Espace** : Lance / Met en pause le chronomètre 3:00.
- **Flèche Droite `→`** : Slide suivante.
- **Flèche Gauche `←`** : Slide précédente.
- **Touche `P`** : Ouvre le **Prompteur discret** avec les phrases clés et repères orateurs.
- **Bouton 🚀 Ouvrir le MVP Live** : Bascule sur [http://localhost:3005](http://localhost:3005).

---

## ⏱️ Le Timing Idéal pour le Duel 3:00

| Minute | Slide | Critère Visé | Ce qu'il faut dire / faire |
| :---: | :---: | :---: | :--- |
| **0:00 - 0:40** | Slide 1 : Problème | **Pertinence (5 pts)** | Regarder le jury. Poser la question de départ : *"Combien de fois avez-vous perdu 2h sur... ?"*. Annoncer le nom du produit. |
| **0:40 - 2:00** | Slide 2 : Démo Live | **MVP + Démo (10 pts)** | Cliquer sur *Ouvrir le MVP Live*. Montrer les données réalistes (générées via `./seed.sh`). Exécuter la fonction IA "waouh" en streaming. |
| **2:00 - 2:30** | Slide 3 : Architecture | **UX & Tech (5 pts)** | Montrer la rigueur : 6 dev, TypeScript strict, architecture multi-agents sans conflit, bascule offline transparente. |
| **2:30 - 3:00** | Slide 4 : Vision | **Pitch & Clarté (5 pts)** | Roadmap SaaS, modèle économique, phrase de fin mémorable. Dire *"Merci pour votre écoute, place à vos questions !"* à 2:55. |
