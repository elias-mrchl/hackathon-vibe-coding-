import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { generateRouter } from './api/generate.js';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes API
app.use('/api', generateRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 [BACKEND ENGINE] Serveur démarré sur http://localhost:${PORT}`);
});
