import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { tokenTelemetry } from './ai/tokenGovernor.js';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const SYNC_AGENTS_DIR = path.resolve(process.cwd(), '../../sync/agents');

app.use(cors());
app.use(express.json());

const DEFAULT_ROLES: Record<number, string> = {
  1: 'Rôle 1 : Lead Architect & Shared Contracts',
  2: 'Rôle 2 : Backend Core & API Engine',
  3: 'Rôle 3 : Frontend UI / Design System & Shell',
  4: 'Rôle 4 : Frontend App & User Flows',
  5: 'Rôle 5 : AI Features & Prompt Engine',
  6: 'Rôle 6 : DevOps, QA, Seed & Demo',
  7: 'Rôle 7 : Realtime, WebSockets & Integrations',
  8: 'Rôle 8 : QA, Automated Tests & Security',
  9: 'Rôle 9 : Frontend Data Viz, Motion & UX Polish',
};

function computeCostUsd(inputTokens: number, outputTokens: number): number {
  return Number(((inputTokens * 0.000000075) + (outputTokens * 0.0000003)).toFixed(6));
}

function readAgentTokenStats() {
  const telemetryAgents = tokenTelemetry.getAllAgentsStats();
  const agents = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => {
    const filePath = path.join(SYNC_AGENTS_DIR, `agent-${id}.json`);
    let fileData: any = {};
    if (fs.existsSync(filePath)) {
      try {
        fileData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      } catch {
        fileData = {};
      }
    }
    const fileTokens = fileData.tokens || {};
    const mem = telemetryAgents[id - 1];
    const inputTokens = Math.max(0, Number(fileTokens.input || 0)) + mem.inputTokens;
    const outputTokens = Math.max(0, Number(fileTokens.output || 0)) + mem.outputTokens;
    const totalTokens = inputTokens + outputTokens;
    const calls = Math.max(0, Number(fileTokens.calls || 0)) + mem.calls;
    const estimatedCostUsd = computeCostUsd(inputTokens, outputTokens);

    return {
      agent: id,
      role: String(fileData.role || DEFAULT_ROLES[id] || `Rôle ${id}`),
      status: String(fileData.status || 'IDLE'),
      inputTokens,
      outputTokens,
      totalTokens,
      calls,
      estimatedCostUsd,
    };
  });

  const totalInputTokens = agents.reduce((acc, a) => acc + a.inputTokens, 0);
  const totalOutputTokens = agents.reduce((acc, a) => acc + a.outputTokens, 0);
  const totalCalls = agents.reduce((acc, a) => acc + a.calls, 0);
  const estimatedCostUsd = computeCostUsd(totalInputTokens, totalOutputTokens);

  return {
    totalInputTokens,
    totalOutputTokens,
    totalTokens: totalInputTokens + totalOutputTokens,
    totalCalls,
    estimatedCostUsd,
    agents,
    updatedAt: new Date().toISOString(),
  };
}

// Healthcheck pour les tests et la démo
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'VCA Backend Ready',
    timestamp: new Date().toISOString(),
  });
});

// Compteur de tokens global pour les 9 IAs
app.get('/api/tokens', (_req, res) => {
  res.json(readAgentTokenStats());
});

app.post('/api/tokens/add', (req, res) => {
  const { agentId, inputTokens, outputTokens = 0, calls = 1 } = req.body || {};
  const id = Number(agentId);
  if (!Number.isInteger(id) || id < 1 || id > 9) {
    res.status(400).json({ error: 'agentId invalide (attendu 1..9)' });
    return;
  }
  const inTok = Math.max(0, Math.floor(Number(inputTokens) || 0));
  const outTok = Math.max(0, Math.floor(Number(outputTokens) || 0));
  const callCount = Math.max(1, Math.floor(Number(calls) || 1));

  const filePath = path.join(SYNC_AGENTS_DIR, `agent-${id}.json`);
  if (fs.existsSync(filePath)) {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const prev = data.tokens || {};
      const nextIn = Math.max(0, Number(prev.input || 0)) + inTok;
      const nextOut = Math.max(0, Number(prev.output || 0)) + outTok;
      const nextCalls = Math.max(0, Number(prev.calls || 0)) + callCount;
      data.tokens = {
        input: nextIn,
        output: nextOut,
        total: nextIn + nextOut,
        calls: nextCalls,
        estimated_cost_usd: computeCostUsd(nextIn, nextOut),
      };
      data.updated_at = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch {
      for (let i = 0; i < callCount; i++) {
        tokenTelemetry.record(i === 0 ? inTok : 0, i === 0 ? outTok : 0, id);
      }
    }
  } else {
    for (let i = 0; i < callCount; i++) {
      tokenTelemetry.record(i === 0 ? inTok : 0, i === 0 ? outTok : 0, id);
    }
  }

  res.json(readAgentTokenStats());
});

app.post('/api/tokens/reset', (req, res) => {
  const rawId = req.body?.agentId;
  const targetIds =
    rawId !== undefined && rawId !== null
      ? [Number(rawId)].filter((n) => Number.isInteger(n) && n >= 1 && n <= 9)
      : [1, 2, 3, 4, 5, 6, 7, 8, 9];

  for (const id of targetIds) {
    tokenTelemetry.reset(id);
    const filePath = path.join(SYNC_AGENTS_DIR, `agent-${id}.json`);
    if (fs.existsSync(filePath)) {
      try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        data.tokens = { input: 0, output: 0, total: 0, calls: 0, estimated_cost_usd: 0 };
        data.updated_at = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      } catch {
        // ignore read/write error
      }
    }
  }

  res.json(readAgentTokenStats());
});

// ============================================================================
// VOS ROUTES MÉTIER SERONT AJOUTÉES ICI PENDANT LE HACKATHON (Rôles 2 & 5)
// ============================================================================

app.listen(PORT, () => {
  console.log(`🚀 [BACKEND ENGINE] Serveur vierge prêt sur http://localhost:${PORT}`);
});
