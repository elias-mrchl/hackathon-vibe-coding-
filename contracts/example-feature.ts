/**
 * EXEMPLE DE CONTRAT D'INTERFACE (Géré par l'Agent 1 - Lead Architect)
 * 
 * Ce fichier est partagé entre le Frontend (Agents 3 & 4), le Backend (Agent 2) et l'IA (Agent 5).
 * RÈGLE D'OR : Le Frontend mocke cette donnée immédiatement, le Backend implémente cette signature exacte.
 */

// 1. Modèle de données principal
export interface GenerationResult {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  score: number;
  createdAt: string;
}

// 2. Requête envoyée par le Frontend (Agent 4)
export interface CreateGenerationRequest {
  topic: string;
  tone: 'professional' | 'funny' | 'hype';
  targetAudience?: string;
}

// 3. Réponse renvoyée par le Backend (Agent 2) & générée par l'IA (Agent 5)
export interface CreateGenerationResponse {
  success: boolean;
  data: GenerationResult;
  processingTimeMs: number;
}

// 4. MOCK OFFICIEL POUR LE DÉVELOPPEMENT SANS ATTENTE
// L'Agent 4 (Frontend) peut consommer ce mock directement avant même que le Backend n'existe !
export const MOCK_GENERATION_RESPONSE: CreateGenerationResponse = {
  success: true,
  data: {
    id: "gen_mock_999",
    title: "VibeCoding Turbo Starter",
    summary: "Une démonstration bluffante prête pour le jury du hackathon.",
    tags: ["IA", "Hackathon", "Productivité"],
    score: 98,
    createdAt: new Date().toISOString(),
  },
  processingTimeMs: 420,
};
