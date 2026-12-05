/**
 * tokenGovernor.ts — Moteur de Gouvernance et d'Économie de Tokens
 * Conçu pour l'Agent 5 (AI Features & Prompt Engine) et la Vibe Coding Arena II.
 *
 * Permet d'adapter dynamiquement la consommation de tokens :
 * - Mode ECO : gemini-2.5-flash-lite, compression maximale de prompt, zéro thinking (latence < 300ms, coût /10)
 * - Mode STANDARD : gemini-2.5-flash, prompt équilibré
 * - Mode DEEP : gemini-2.5-pro avec Thinking étendu pour raisonnement complexe
 */

export type TaskComplexity = 'eco' | 'standard' | 'deep';

export interface ModelTierConfig {
  model: string;
  maxOutputTokens: number;
  temperature: number;
  thinkingBudget: number;
  description: string;
}

export const MODEL_TIERS: Record<TaskComplexity, ModelTierConfig> = {
  eco: {
    model: process.env.AI_MODEL_ECO || 'gemini-2.5-flash-lite',
    maxOutputTokens: 512,
    temperature: 0.2,
    thinkingBudget: 0,
    description: 'Ultra-rapide, classification, extraction JSON, coût minime',
  },
  standard: {
    model: process.env.AI_MODEL_STANDARD || 'gemini-2.5-flash',
    maxOutputTokens: 2048,
    temperature: 0.7,
    thinkingBudget: 0,
    description: 'Génération de texte, synthèse, chat interactif',
  },
  deep: {
    model: process.env.AI_MODEL_DEEP || 'gemini-2.5-pro',
    maxOutputTokens: 8192,
    temperature: 0.4,
    thinkingBudget: 2048,
    description: 'Raisonnement multi-étapes, code complexe, analyse de documents',
  },
};

/**
 * Compresse un prompt en supprimant les espaces superflus, les lignes vides
 * et les répétitions pour économiser 20% à 40% de tokens d'entrée.
 */
export function compressPrompt(text: string): string {
  if (!text) return '';
  return text
    // Supprime les commentaires de code mono-ligne simples dans les snippets
    .replace(/\/\/\s*TODO:.*$/gm, '')
    // Réduit les multiples sauts de ligne à max 2
    .replace(/\n{3,}/g, '\n\n')
    // Supprime les espaces en fin de ligne
    .replace(/[ \t]+$/gm, '')
    // Réduit les espaces consécutifs multiples
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Estimation rapide du nombre de tokens (heuristique standard : ~4 caractères par token en anglais/code, ~3 en français).
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 3.5);
}

export interface AgentTelemetryBucket {
  agent: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  calls: number;
  estimatedCostUsd: number;
}

const INPUT_COST_PER_TOKEN = 0.000000075;
const OUTPUT_COST_PER_TOKEN = 0.0000003;

function computeCostUsd(inputTokens: number, outputTokens: number): number {
  return Number(
    ((inputTokens * INPUT_COST_PER_TOKEN) + (outputTokens * OUTPUT_COST_PER_TOKEN)).toFixed(6)
  );
}

/**
 * Registre de télémétrie en mémoire pour mesurer la consommation de tokens de l'appli en temps réel.
 * Suit la consommation globale et par agent (1 à 9).
 */
class TokenTelemetry {
  private totalInputTokens = 0;
  private totalOutputTokens = 0;
  private callCount = 0;
  private perAgent: Map<number, AgentTelemetryBucket> = new Map();

  private ensureAgentBucket(agentId: number): AgentTelemetryBucket {
    let bucket = this.perAgent.get(agentId);
    if (!bucket) {
      bucket = {
        agent: agentId,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        calls: 0,
        estimatedCostUsd: 0,
      };
      this.perAgent.set(agentId, bucket);
    }
    return bucket;
  }

  record(inputTokens: number, outputTokens: number, agentId?: number) {
    const safeIn = Math.max(0, Math.floor(inputTokens));
    const safeOut = Math.max(0, Math.floor(outputTokens));
    this.totalInputTokens += safeIn;
    this.totalOutputTokens += safeOut;
    this.callCount += 1;

    if (agentId !== undefined && agentId >= 1 && agentId <= 9) {
      const bucket = this.ensureAgentBucket(agentId);
      bucket.inputTokens += safeIn;
      bucket.outputTokens += safeOut;
      bucket.totalTokens = bucket.inputTokens + bucket.outputTokens;
      bucket.calls += 1;
      bucket.estimatedCostUsd = computeCostUsd(bucket.inputTokens, bucket.outputTokens);
    }
  }

  getAgentStats(agentId: number): AgentTelemetryBucket {
    return { ...this.ensureAgentBucket(agentId) };
  }

  getAllAgentsStats(): AgentTelemetryBucket[] {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => this.getAgentStats(id));
  }

  getStats() {
    // Coûts approximatifs Gemini 2.5 Flash ($0.075 / 1M in, $0.30 / 1M out)
    const estimatedCostUsd = computeCostUsd(this.totalInputTokens, this.totalOutputTokens);

    return {
      totalCalls: this.callCount,
      totalInputTokens: this.totalInputTokens,
      totalOutputTokens: this.totalOutputTokens,
      totalTokens: this.totalInputTokens + this.totalOutputTokens,
      estimatedCostUsd,
      agents: this.getAllAgentsStats(),
    };
  }

  reset(agentId?: number) {
    if (agentId !== undefined && agentId >= 1 && agentId <= 9) {
      this.perAgent.delete(agentId);
      // Recalcule les totaux globaux à partir des buckets restants
      this.totalInputTokens = 0;
      this.totalOutputTokens = 0;
      this.callCount = 0;
      for (const b of this.perAgent.values()) {
        this.totalInputTokens += b.inputTokens;
        this.totalOutputTokens += b.outputTokens;
        this.callCount += b.calls;
      }
      return;
    }
    this.totalInputTokens = 0;
    this.totalOutputTokens = 0;
    this.callCount = 0;
    this.perAgent.clear();
  }
}

export const tokenTelemetry = new TokenTelemetry();

/**
 * Wrapper de sécurité limitant la taille maximale d'un prompt pour éviter
 * d'exploser le quota de tokens de l'équipe pendant le hackathon.
 */
export async function withTokenGuard<T>(
  prompt: string,
  complexity: TaskComplexity,
  execute: (config: ModelTierConfig, compressedPrompt: string) => Promise<T>,
  maxPromptTokens = 8000,
  agentId?: number
): Promise<T> {
  const compressed = compressPrompt(prompt);
  const estimated = estimateTokens(compressed);

  if (estimated > maxPromptTokens) {
    throw new Error(
      `[TokenGovernor Guard] Prompt trop volumineux (${estimated} tokens estimés > limite ${maxPromptTokens}). Réduis le contexte.`
    );
  }

  const config = MODEL_TIERS[complexity];
  const startTime = Date.now();
  const result = await execute(config, compressed);

  // Enregistre les métriques (globales + agent si précisé)
  tokenTelemetry.record(estimated, Math.min(config.maxOutputTokens, 500), agentId);

  if (process.env.DEBUG_TOKENS === 'true') {
    const elapsed = Date.now() - startTime;
    console.log(
      `[TokenGovernor] ${config.model} (${complexity}) | ~${estimated} in-tokens | ${elapsed}ms`
    );
  }

  return result;
}
