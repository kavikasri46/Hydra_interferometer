import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import progressRoutes from './routes/progressRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', game: 'G0890: Hydra Interferometer' });
  });

  app.use('/api/progress', progressRoutes);
  app.use('/api/scores', scoreRoutes);
  app.use('/api/achievements', achievementRoutes);

  app.use(errorHandler);
  return app;
}
