/**
 * ZERO-WAIT INTERCEPTOR (Client HTTP Intelligent)
 * 
 * Permet au Frontend (Agents 3 & 4) de développer à 100% sans jamais attendre le Backend (Agent 2).
 * 
 * Comportement :
 * 1. Tente d'appeler le vrai backend.
 * 2. Si le backend répond (200..299) -> renvoie la vraie donnée (isMock: false).
 * 3. Si le backend renvoie 404 (pas encore codé) ou si le serveur est éteint (NetworkError) :
 *    -> Intercepte et renvoie le mock de contracts/registry.ts (isMock: true).
 * 4. Préserve la signature exacte du contrat TypeScript.
 */

import { MOCK_REGISTRY, MockDefinition } from '@contracts/registry';

export type InterceptorMode = 'auto' | 'force-mock' | 'force-real';

export interface ApiResponse<T = any> {
  data: T;
  isMock: boolean;
  status: number;
  durationMs: number;
  url: string;
}

export interface RequestOptions extends RequestInit {
  modeOverride?: InterceptorMode;
  mockDelayMs?: number;
}

// État global du mode d'interception (configurable depuis l'UI)
let currentMode: InterceptorMode = (localStorage.getItem('VCA_INTERCEPTOR_MODE') as InterceptorMode) || 'auto';
const listeners: Array<(event: { url: string; isMock: boolean; status: number }) => void> = [];

export function setInterceptorMode(mode: InterceptorMode) {
  currentMode = mode;
  localStorage.setItem('VCA_INTERCEPTOR_MODE', mode);
}

export function getInterceptorMode(): InterceptorMode {
  return currentMode;
}

export function onApiCall(listener: (event: { url: string; isMock: boolean; status: number }) => void) {
  listeners.push(listener);
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx !== -1) listeners.splice(idx, 1);
  };
}

function notifyListeners(url: string, isMock: boolean, status: number) {
  listeners.forEach(fn => fn({ url, isMock, status }));
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function findMock(url: string, method: string = 'GET'): MockDefinition | undefined {
  const cleanUrl = url.split('?')[0];
  const exact = MOCK_REGISTRY[cleanUrl];
  if (exact && (!exact.method || exact.method.toUpperCase() === method.toUpperCase())) {
    return exact;
  }
  // Recherche par préfixe
  for (const [key, mock] of Object.entries(MOCK_REGISTRY)) {
    if (cleanUrl.startsWith(key) && (!mock.method || mock.method.toUpperCase() === method.toUpperCase())) {
      return mock;
    }
  }
  return undefined;
}

async function request<T = any>(
  url: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const mode = options.modeOverride || currentMode;
  const method = (options.method || 'GET').toUpperCase();
  const startTime = performance.now();
  const mockDef = findMock(url, method);

  // 1. Mode FORCE-MOCK : renvoie directement le mock
  if (mode === 'force-mock' && mockDef) {
    await sleep(options.mockDelayMs ?? mockDef.delayMs ?? 150);
    const body = options.body ? JSON.parse(options.body as string) : undefined;
    const mockData = await mockDef.handler(body);
    const durationMs = Math.round(performance.now() - startTime);
    notifyListeners(url, true, 200);
    console.info(`⚡ [ZERO-WAIT MOCK] ${method} ${url} (Forcé)`, mockData);
    return { data: mockData, isMock: true, status: 200, durationMs, url };
  }

  // 2. Tente le vrai appel réseau
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    // Si le backend existe et répond avec succès
    if (response.ok) {
      const data = await response.json();
      const durationMs = Math.round(performance.now() - startTime);
      notifyListeners(url, false, response.status);
      return { data, isMock: false, status: response.status, durationMs, url };
    }

    // Si le backend renvoie 404 (route pas encore implémentée par l'Agent 2)
    if (response.status === 404 && mode === 'auto' && mockDef) {
      console.warn(`⚡ [ZERO-WAIT FALLBACK] 404 sur ${method} ${url} -> Bascule automatique sur le Mock`);
      await sleep(options.mockDelayMs ?? mockDef.delayMs ?? 200);
      const body = options.body ? JSON.parse(options.body as string) : undefined;
      const mockData = await mockDef.handler(body);
      const durationMs = Math.round(performance.now() - startTime);
      notifyListeners(url, true, 200);
      return { data: mockData, isMock: true, status: 200, durationMs, url };
    }

    // Autre erreur HTTP (ex: 500)
    const errorBody = await response.text();
    notifyListeners(url, false, response.status);
    throw new Error(`HTTP ${response.status}: ${errorBody}`);

  } catch (error: any) {
    // Si serveur éteint ou erreur réseau
    if (mode === 'auto' && mockDef) {
      console.warn(`⚡ [ZERO-WAIT OFFLINE] Réseau indisponible pour ${method} ${url} -> Mock activé`, error.message);
      await sleep(options.mockDelayMs ?? mockDef.delayMs ?? 200);
      const body = options.body ? JSON.parse(options.body as string) : undefined;
      const mockData = await mockDef.handler(body);
      const durationMs = Math.round(performance.now() - startTime);
      notifyListeners(url, true, 200);
      return { data: mockData, isMock: true, status: 200, durationMs, url };
    }

    notifyListeners(url, false, 0);
    throw error;
  }
}

export const apiClient = {
  get: <T = any>(url: string, options?: RequestOptions) =>
    request<T>(url, { ...options, method: 'GET' }),

  post: <T = any>(url: string, body?: any, options?: RequestOptions) =>
    request<T>(url, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T = any>(url: string, body?: any, options?: RequestOptions) =>
    request<T>(url, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T = any>(url: string, options?: RequestOptions) =>
    request<T>(url, { ...options, method: 'DELETE' }),
};
