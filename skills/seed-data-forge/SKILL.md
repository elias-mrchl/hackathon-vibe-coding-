---
name: seed-data-forge
description: Générateur de fausses données ultra-réalistes et immersives pour les démonstrations de hackathon. Génère des utilisateurs réels avec avatars HD, des métriques temporelles pour graphiques, et un flux d'activité récent.
---

# 🎲 Seed Data Forge — Skill Guide pour l'Équipe & les IAs

> **Objectif** : Transformer une application vide en un produit vivant, attractif et impressionnant pour le jury de la Vibe Coding Arena II.

---

## 🎯 Quand utiliser ce Skill ?

- **Agent 6 (QA & Demo)** : Avant les battles du dimanche matin et la finale, pour alimenter l'application avec des données parfaites sans bugs.
- **Agent 4 (Frontend App)** : Pour afficher immédiatement de vrais utilisateurs, des listes crédibles et de superbes graphiques de métriques.
- **Agent 2 (Backend)** : Pour injecter un jeu de données de test en base de données ou dans les routes d'API.

---

## ⚡ Exécution Rapide

Dans le terminal à la racine du projet :

```bash
# 1. Génération standard (8 utilisateurs, 30 jours de métriques, activités) :
./seed.sh

# 2. Générer 15 utilisateurs avec un historique personnalisé :
./seed.sh --users 15 --metrics-days 60
```

---

## 📦 Fichiers Produits

1. **`project/contracts/seed.ts`** :
   Fichier TypeScript exportant les tableaux typés prêts à être importés dans React :
   ```tsx
   import { SEED_USERS, SEED_METRICS, SEED_ACTIVITIES, SEED_ITEMS } from '@contracts/seed';

   // Exemple dans un composant de profil ou de liste :
   export function UserList() {
     return (
       <div className="space-y-3">
         {SEED_USERS.map(user => (
           <div key={user.id} className="flex items-center gap-3">
             <img src={user.avatar} className="w-10 h-10 rounded-full object-cover" />
             <div>
               <p className="font-medium text-sm text-zinc-100">{user.name}</p>
               <p className="text-xs text-zinc-400">{user.role} • {user.company}</p>
             </div>
           </div>
         ))}
       </div>
     );
   }
   ```

2. **`project/contracts/seed_data.json`** :
   Le fichier JSON brut consommable par le Backend Express, une base SQLite, Prisma, ou Python.

---

## 🛡️ Règle d'or pour le Jury
Ne jamais présenter une application avec :
- `test@test.com` ou `John Doe`
- Des listes avec 1 seul élément
- Des graphiques plats ou vides

Avec Seed Data Forge, votre application ressemble à un SaaS en production utilisé par des centaines de personnes dès la première seconde de la démonstration !
