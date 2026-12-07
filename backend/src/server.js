import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDatabase(process.env.MONGODB_URI);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Hydra Interferometer backend running on port ${PORT}`);
  });
}

start();
