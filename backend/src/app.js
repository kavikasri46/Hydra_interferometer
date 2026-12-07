import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import progressRoutes from './routes/progressRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { connectDatabase, isDatabaseConnected } from './config/database.js';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
  app.use(express.json());

  app.get('/api/health', async (_req, res) => {
    const dbReady = process.env.MONGODB_URI
      ? await connectDatabase(process.env.MONGODB_URI)
      : false;
    res.json({
      status: 'ok',
      game: 'G0890: Hydra Interferometer',
      database: dbReady || isDatabaseConnected() ? 'connected' : 'memory-fallback'
    });
  });

  app.use('/api', async (req, _res, next) => {
    if (req.path !== '/health' && process.env.MONGODB_URI && !isDatabaseConnected()) {
      await connectDatabase(process.env.MONGODB_URI);
    }
    next();
  });

  app.use('/api/progress', progressRoutes);
  app.use('/api/scores', scoreRoutes);
  app.use('/api/achievements', achievementRoutes);

  app.use(errorHandler);
  return app;
}

const app = createApp();
export default app;
