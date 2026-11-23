import { Router, Request, Response } from 'express';
import { MOCK_GENERATION_RESPONSE } from '../../../contracts/example-feature.js';

export const generateRouter = Router();

generateRouter.post('/generate', async (req: Request, res: Response) => {
  try {
    const { topic } = req.body;
    
    // Si pas de topic, utilise le mock
    if (!topic) {
      return res.json(MOCK_GENERATION_RESPONSE);
    }

    // Réponse structurée conforme aux contrats de l'Agent 1
    const response = {
      ...MOCK_GENERATION_RESPONSE,
      data: {
        ...MOCK_GENERATION_RESPONSE.data,
        id: `gen_${Date.now()}`,
        title: `Projet: ${topic}`,
        summary: `Analyse et prototype généré pour: ${topic}`,
      },
      processingTimeMs: Math.floor(Math.random() * 200) + 150,
    };

    return res.json(response);
  } catch (error) {
    console.error('Erreur génération:', error);
    return res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});
