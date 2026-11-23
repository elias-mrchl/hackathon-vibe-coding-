import React, { useEffect, useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Button, Badge, MockStatusBadge } from './components/ui';
import { KpiCard, AreaTrendChart, BarDistributionChart, ActivityTimeline } from './components/viz';
import { SEED_METRICS, SEED_ACTIVITIES } from '@contracts/seed';
import { apiClient } from './services/apiClient';
import { Zap, Leaf, Euro, Building2, Sparkles } from 'lucide-react';

export function App() {
  const [loading, setLoading] = useState(false);
  const [auditSuccess, setAuditSuccess] = useState(false);

  // Transforme les 31 jours de seed en format de courbe
  const trendData = SEED_METRICS.map((m) => ({
    label: m.displayDate,
    value: Math.round(m.apiRequests * 1.8), // Kg de CO2 économisé
  }));

  const handleSimulateAiAudit = async () => {
    setLoading(true);
    setAuditSuccess(false);

    try {
      // Appel transparent qui utilise le backend live ou bascule sur mock si offline
      await apiClient.get('/api/audits/summary');
      setTimeout(() => {
        setLoading(false);
        setAuditSuccess(true);
      }, 800);
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* HEADER HERO */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="success" dot>
                GreenPulse • Copilote Carbone
              </Badge>
              <span className="text-xs text-zinc-500 font-mono">Live Demo</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Tableau de Bord Énergétique & Bilan RSE
            </h1>
            <p className="text-xs text-zinc-400">
              Audit instantané par IA et pilotage des émissions Scope 1, 2 et 3 pour PME.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="md"
              loading={loading}
              onClick={handleSimulateAiAudit}
              className="flex items-center gap-2 font-bold shadow-lg shadow-blue-500/10"
            >
              <Sparkles className="w-4 h-4 text-blue-200" />
              <span>Lancer un Audit IA Instantané</span>
            </Button>
          </div>
        </div>

        {/* ALERTE SUCCÈS AUDIT */}
        {auditSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>
                <strong>Audit IA Terminé avec succès !</strong> 3 recommandations prioritaires générées pour réduire 24.5% des émissions.
              </span>
            </div>
            <button
              onClick={() => setAuditSuccess(false)}
              className="text-emerald-400 hover:text-white font-bold ml-4"
            >
              ✕
            </button>
          </div>
        )}

        {/* 4 CARTES KPI HAUT DE PAGE */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total CO2 Économisé"
            value="18,450 kg"
            delta={{ value: "+24.5%", isPositive: true, period: "vs mois dernier" }}
            icon={Leaf}
          />
          <KpiCard
            title="Économies Estimées"
            value="32,600 €"
            delta={{ value: "+18.2%", isPositive: true, period: "gains annuels" }}
            icon={Euro}
          />
          <KpiCard
            title="Énergie Traitée"
            value="142,500 kWh"
            delta={{ value: "-8.4%", isPositive: true, period: "consommation" }}
            icon={Zap}
          />
          <KpiCard
            title="PME Accompagnées"
            value="42"
            subtitle="Hauts-de-France & Métropole Lilloise"
            icon={Building2}
          />
        </div>

        {/* GRILLES DE GRAPHIQUES & ACTIVITÉ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* GRAPHIQUE ÉVOLUTION (2 COLONNES) */}
          <div className="lg:col-span-2">
            <AreaTrendChart
              title="Trajectoire de Réduction Carbone (30 Jours)"
              data={trendData}
              color="emerald"
              valueSuffix=" kg CO2"
              height={260}
            />
          </div>

          {/* RÉPARTITION SCOPE 1, 2, 3 (1 COLONNE) */}
          <div className="lg:col-span-1">
            <BarDistributionChart
              title="Répartition des Émissions"
              categories={[
                { label: 'Scope 1 (Direct : Gaz, Flotte)', count: 4200, color: 'bg-rose-500' },
                { label: 'Scope 2 (Électricité, Chauffage)', count: 2800, color: 'bg-amber-500' },
                { label: 'Scope 3 (Achats & Logistique)', count: 6500, color: 'bg-blue-500' },
              ]}
              totalLabel="Total 13,500 kg"
            />
          </div>
        </div>

        {/* TIMELINE D'ACTIVITÉ EN TEMPS RÉEL */}
        <div>
          <ActivityTimeline
            title="Derniers Audits & Rapports Générés par l'IA"
            activities={SEED_ACTIVITIES}
            maxItems={4}
          />
        </div>
      </main>

      {/* FOOTER & TELEMETRIE */}
      <footer className="border-t border-border py-4 px-6 bg-surface text-xs text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>Vibe Coding Arena II • Équipe de 6 Personnes • Lille</span>
        <div className="flex items-center gap-4">
          <MockStatusBadge />
          <span className="font-mono text-[11px] text-zinc-400">GreenPulse Engine v1.0</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
