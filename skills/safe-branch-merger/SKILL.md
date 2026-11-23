---
name: safe-branch-merger
description: Assistant de fusion Git sécurisée garantissant le respect des territoires de code, la compilation TypeScript et l'absence de conflits avant intégration sur la branche main. Notifie l'équipe sur Discord.
---

# 🔀 Safe Branch Merger — Le Pilote de Fusion Git Zéro-Conflit

> **Objectif** : Éliminer la hantise des conflits Git du samedi soir et du dimanche matin lorsque les 6 équipiers intègrent leurs fonctionnalités sur la branche `main`.

---

## ⚡ Pourquoi ce Skill est Essentiel ?

À 6 personnes codant en parallèle avec des IAs, les fusions manuelles (`git merge`) provoquent souvent :
1. **Des régressions silencieuses** : un composant qui ne compile plus parce qu'une prop a changé.
2. **Des empiétements de territoire** : un développeur backend qui touche à un fichier CSS du designer par erreur.
3. **Le blocage de la branche `main`** à quelques minutes du dépôt de 14h00.

---

## 🚀 Utilisation Immédiate

Pour fusionner la branche de travail d'un membre de l'équipe :

```bash
# Exemple pour intégrer la branche du rôle 2 (Backend) :
./merge.sh feat/role-2-backend
# ou
npm run merge -- feat/role-2-backend
```

### Ce que le script exécute automatiquement :
1. **Vérifie la propreté du workspace** : empêche les commits parasites.
2. **Audit des Territoires** : détecte si des fichiers réservés à un autre rôle ont été modifiés.
3. **Contrôle TypeScript Strict** : compile `client` et `server` avec `tsc --noEmit`. Si une erreur existe, la fusion est **bloquée net**.
4. **Fusion propre & Push** : réalise un merge propre sans conflit et pousse sur `origin/main`.
5. **Notification Discord** : poste un bel embed vert sur le salon Discord de l'équipe pour annoncer la mise en commun de la fonctionnalité.
