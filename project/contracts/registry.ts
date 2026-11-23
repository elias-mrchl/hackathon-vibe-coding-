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
};
