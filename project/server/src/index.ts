import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

import { auditsRouter } from './api/audits.js';

// Healthcheck pour les tests et la démo
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'VCA Backend Ready',
    timestamp: new Date().toISOString(),
  });
});

// Routes métier GreenPulse (Rôle 2)
app.use('/api/audits', auditsRouter);

app.listen(PORT, () => {
  console.log(`🚀 [BACKEND ENGINE] Serveur vierge prêt sur http://localhost:${PORT}`);
});
