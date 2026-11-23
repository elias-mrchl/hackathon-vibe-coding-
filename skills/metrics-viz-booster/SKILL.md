---
name: metrics-viz-booster
description: Composants graphiques et compteurs de métriques animés prêts à l'emploi (style Anti-AI Slop, SVG pur, zéro dépendance lourde) connectés directement à Seed Data Forge pour épater le jury en 1 clic.
---

# 📊 Metrics Viz Booster — Graphiques & Compteurs Animés en 1 Clic

> **Objectif** : Donner à votre application l'apparence d'un produit SaaS haut de gamme avec des graphiques interactifs et des compteurs de KPI, sans perdre de temps à installer ou débugger des bibliothèques de graphiques complexes.

---

## ⚡ Pourquoi ce Skill fait la Différence ?

- **Zéro Dépendance Lourde** : Composants en pur SVG natif React + Tailwind. Pas de bundle de 500 Ko, pas de bugs de canvas ou de conflits de versions.
- **Connecté à Seed Data Forge** : Les graphiques consomment directement les 31 jours de métriques de [project/contracts/seed.ts](file:///home/elias/perso/ia/agent_hack/project/contracts/seed.ts).
- **Design 100% Anti-AI Slop** : Surfaces solides zinc sombre (#18181b), lignes précises, tooltips interactifs fluides.

---

## 📦 Les 4 Composants Disponibles

Tous les composants sont exportés depuis `@components/viz` (ou `../components/viz`) :

### 1. `KpiCard` (Compteur Clé avec Tendance)
```tsx
import { KpiCard } from '../components/viz';
import { Users, Zap } from 'lucide-react';

<KpiCard
  title="Requêtes API Traitées"
  value="142,890"
  delta={{ value: "+18.4%", isPositive: true, period: "vs semaine dernière" }}
  icon={Zap}
/>
```

### 2. `AreaTrendChart` (Courbe de Tendance Interactive)
Alimenté directement par `SEED_METRICS` :
```tsx
import { AreaTrendChart } from '../components/viz';
import { SEED_METRICS } from '@contracts/seed';

// Mappe les 31 jours de métriques pour le graphique :
const chartData = SEED_METRICS.map(m => ({
  label: m.displayDate,
  value: m.apiRequests
}));

<AreaTrendChart
  title="Volume d'activité (30 derniers jours)"
  data={chartData}
  color="emerald"
  valueSuffix=" req"
/>
```

### 3. `BarDistributionChart` (Barres de Répartition)
```tsx
import { BarDistributionChart } from '../components/viz';

<BarDistributionChart
  title="Répartition par Catégorie"
  categories={[
    { label: "Modèles Gemini Flash", count: 1240, color: "bg-blue-500" },
    { label: "Analyse Multimodale", count: 850, color: "bg-emerald-500" },
    { label: "Export & Synthèse", count: 320, color: "bg-purple-500" },
  ]}
  totalLabel="Total Requêtes"
/>
```

### 4. `ActivityTimeline` (Flux d'Activité en Direct)
```tsx
import { ActivityTimeline } from '../components/viz';
import { SEED_ACTIVITIES } from '@contracts/seed';

<ActivityTimeline
  title="Flux d'Activité en Direct"
  activities={SEED_ACTIVITIES}
  maxItems={5}
/>
```
