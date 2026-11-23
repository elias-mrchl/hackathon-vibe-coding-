import { Router } from 'express';
import type { DashboardSummary } from '../../../contracts/index.js';

export const auditsRouter = Router();

auditsRouter.get('/summary', (req, res) => {
  const summary: DashboardSummary = {
    totalAudits: 42,
    totalCo2SavedKg: 18450,
    totalSavingsEuros: 32600,
    activeCompanies: 18,
    averageReductionPercent: 24.5,
    recentAudits: [
      {
        id: 'aud-01',
        companyId: 'comp-01',
        companyName: 'Lille Logistics Hub',
        createdAt: new Date().toISOString(),
        status: 'completed',
        scope1Co2Kg: 4200,
        scope2Co2Kg: 2800,
        scope3Co2Kg: 6500,
        totalCo2Kg: 13500,
        totalEnergyKwh: 38000,
        estimatedCostEuros: 7600,
        recommendations: [
          {
            id: 'rec-01',
            title: 'Optimisation des tournées et flotte électrique',
            category: 'transport',
            impactLevel: 'high',
            co2ReductionKg: 3200,
            annualSavingsEuros: 5400,
            implementationEase: 'moderate',
            description: 'Passage des livraisons du dernier kilomètre en utilitaires électriques.',
          },
        ],
        aiAnalysisSummary: 'Potentiel de réduction immédiat de 28% sur le Scope 1.',
      },
    ],
    metricsHistory: [
      { date: '2026-11-01', displayDate: '01 Nov', co2EmittedKg: 1200, co2SavedKg: 350, energyKwh: 4500 },
      { date: '2026-11-08', displayDate: '08 Nov', co2EmittedKg: 1100, co2SavedKg: 420, energyKwh: 4300 },
      { date: '2026-11-15', displayDate: '15 Nov', co2EmittedKg: 980, co2SavedKg: 510, energyKwh: 3900 },
      { date: '2026-11-22', displayDate: '22 Nov', co2EmittedKg: 850, co2SavedKg: 640, energyKwh: 3400 },
    ],
  };

  res.json({
    success: true,
    data: summary,
  });
});
