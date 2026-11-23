/**
 * CONTRATS DE DONNÉES DU PROJET GREENPULSE (Rôle 1 - Lead Architect)
 * 
 * Source de vérité unique partagée entre le Frontend (Rôles 3 & 4),
 * le Backend (Rôle 2) et le Prompt Engine (Rôle 5).
 */

export interface CompanyProfile {
  id: string;
  name: string;
  sector: 'tech' | 'manufacturing' | 'retail' | 'services' | 'logistics';
  employeeCount: number;
  city: string;
}

export type AuditStatus = 'pending' | 'analyzing' | 'completed' | 'failed';

export interface AuditRecommendation {
  id: string;
  title: string;
  category: 'energy' | 'transport' | 'datacenter' | 'waste';
  impactLevel: 'low' | 'medium' | 'high';
  co2ReductionKg: number;
  annualSavingsEuros: number;
  implementationEase: 'easy' | 'moderate' | 'complex';
  description: string;
}

export interface EnergyAudit {
  id: string;
  companyId: string;
  companyName: string;
  createdAt: string;
  status: AuditStatus;
  scope1Co2Kg: number; // Émissions directes (gaz, carburant)
  scope2Co2Kg: number; // Émissions indirectes (électricité)
  scope3Co2Kg: number; // Chaîne de valeur & fournisseurs
  totalCo2Kg: number;
  totalEnergyKwh: number;
  estimatedCostEuros: number;
  recommendations: AuditRecommendation[];
  aiAnalysisSummary?: string;
}

export interface CarbonMetricPoint {
  date: string;
  displayDate: string;
  co2EmittedKg: number;
  co2SavedKg: number;
  energyKwh: number;
}

export interface DashboardSummary {
  totalAudits: number;
  totalCo2SavedKg: number;
  totalSavingsEuros: number;
  activeCompanies: number;
  averageReductionPercent: number;
  recentAudits: EnergyAudit[];
  metricsHistory: CarbonMetricPoint[];
}

export interface CreateAuditRequest {
  companyName: string;
  sector: CompanyProfile['sector'];
  energyKwh: number;
  invoiceFileUrl?: string;
}
