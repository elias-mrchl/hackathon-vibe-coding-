/**
 * REGISTRE DES MOCKS (Géré par l'Agent 1 - Lead Architect)
 * 
 * Enregistrez ici les mocks de vos routes au fur et à mesure de votre projet.
 * Le Zero-Wait Interceptor utilisera automatiquement ces définitions si le backend
 * ne répond pas encore.
 */

export interface MockDefinition<TReq = any, TRes = any> {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  handler: (body?: TReq, params?: Record<string, string>) => TRes | Promise<TRes>;
  delayMs?: number;
}

import type { GlobalTokenStats } from './index';

const MOCK_AGENTS_TOKENS: GlobalTokenStats['agents'] = [
  { agent: 1, role: 'Rôle 1 : Lead Architect & Shared Contracts', status: 'IDLE', inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCostUsd: 0 },
  { agent: 2, role: 'Rôle 2 : Backend Core & API Engine', status: 'IDLE', inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCostUsd: 0 },
  { agent: 3, role: 'Rôle 3 : Frontend UI / Design System & Shell', status: 'IDLE', inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCostUsd: 0 },
  { agent: 4, role: 'Rôle 4 : Frontend App & User Flows', status: 'IDLE', inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCostUsd: 0 },
  { agent: 5, role: 'Rôle 5 : AI Features & Prompt Engine', status: 'IDLE', inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCostUsd: 0 },
  { agent: 6, role: 'Rôle 6 : DevOps, QA, Seed & Demo', status: 'IDLE', inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCostUsd: 0 },
];

function buildMockGlobalTokenStats(): GlobalTokenStats {
  const totalInputTokens = MOCK_AGENTS_TOKENS.reduce((acc, a) => acc + a.inputTokens, 0);
  const totalOutputTokens = MOCK_AGENTS_TOKENS.reduce((acc, a) => acc + a.outputTokens, 0);
  const totalCalls = MOCK_AGENTS_TOKENS.reduce((acc, a) => acc + a.calls, 0);
  const estimatedCostUsd = Number(
    MOCK_AGENTS_TOKENS.reduce((acc, a) => acc + a.estimatedCostUsd, 0).toFixed(6)
  );
  return {
    totalInputTokens,
    totalOutputTokens,
    totalTokens: totalInputTokens + totalOutputTokens,
    totalCalls,
    estimatedCostUsd,
    agents: MOCK_AGENTS_TOKENS.map(a => ({ ...a })),
    updatedAt: new Date().toISOString(),
  };
}

// Registre vierge : ajoutez vos mocks ici dès samedi matin
export const MOCK_REGISTRY: Record<string, MockDefinition> = {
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
  '/api/tokens': {
    url: '/api/tokens',
    method: 'GET',
    delayMs: 60,
    handler: () => buildMockGlobalTokenStats(),
  },
  '/api/tokens/add': {
    url: '/api/tokens/add',
    method: 'POST',
    delayMs: 60,
    handler: (body?: { agentId: number; inputTokens: number; outputTokens?: number; calls?: number }) => {
      if (body && body.agentId >= 1 && body.agentId <= 6) {
        const target = MOCK_AGENTS_TOKENS[body.agentId - 1];
        const inTok = Math.max(0, Math.floor(body.inputTokens || 0));
        const outTok = Math.max(0, Math.floor(body.outputTokens || 0));
        const calls = Math.max(1, Math.floor(body.calls ?? 1));
        target.inputTokens += inTok;
        target.outputTokens += outTok;
        target.totalTokens = target.inputTokens + target.outputTokens;
        target.calls += calls;
        target.estimatedCostUsd = Number(
          (target.inputTokens * 0.000000075 + target.outputTokens * 0.0000003).toFixed(6)
        );
      }
      return buildMockGlobalTokenStats();
    },
  },
  '/api/tokens/reset': {
    url: '/api/tokens/reset',
    method: 'POST',
    delayMs: 60,
    handler: (body?: { agentId?: number }) => {
      for (const item of MOCK_AGENTS_TOKENS) {
        if (!body?.agentId || item.agent === body.agentId) {
          item.inputTokens = 0;
          item.outputTokens = 0;
          item.totalTokens = 0;
          item.calls = 0;
          item.estimatedCostUsd = 0;
        }
      }
      return buildMockGlobalTokenStats();
    },
  },
};
