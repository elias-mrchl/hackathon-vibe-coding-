/**
 * REGISTRE CENTRAL DES MOCKS (Géré par l'Agent 1 - Lead Architect)
 * 
 * Dès qu'un contrat est créé, l'Agent 1 l'enregistre ici.
 * Le client HTTP Zero-Wait intercepte automatiquement toute route non encore développée
 * par le Backend (Agent 2) et renvoie le mock sans bloquer le Frontend (Agents 3 & 4).
 */

import { MOCK_GENERATION_RESPONSE, CreateGenerationResponse } from './example-feature';

export interface MockDefinition<TReq = any, TRes = any> {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  handler: (body?: TReq, params?: Record<string, string>) => TRes | Promise<TRes>;
  delayMs?: number;
}

export const MOCK_REGISTRY: Record<string, MockDefinition> = {
  '/api/generate': {
    url: '/api/generate',
    method: 'POST',
    delayMs: 250,
    handler: (body?: { topic?: string; tone?: string }): CreateGenerationResponse => {
      const topic = body?.topic || "Démo Hackathon";
      return {
        ...MOCK_GENERATION_RESPONSE,
        data: {
          ...MOCK_GENERATION_RESPONSE.data,
          id: `mock_${Date.now()}`,
          title: `Prototype: ${topic}`,
          summary: `Analyse générée automatiquement via le Zero-Wait Interceptor pour "${topic}".`,
          createdAt: new Date().toISOString(),
        },
        processingTimeMs: 250,
      };
    },
  },

  '/api/health': {
    url: '/api/health',
    method: 'GET',
    delayMs: 50,
    handler: () => ({
      status: 'ok',
      service: 'vca-backend',
      isMock: true,
      timestamp: new Date().toISOString(),
    }),
  },
};
