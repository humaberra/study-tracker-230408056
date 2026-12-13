// server.js starts the application: connect to MongoDB first, then listen.
import mongoose from 'mongoose';
import app from './app.js';
import config from './config.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry the first connection so the API does not stay down
// when MongoDB is still starting (see README, Self-Study).
async function connectWithRetry() {
  for (let attempt = 1; attempt <= config.dbConnectRetries; attempt += 1) {
    try {
      await mongoose.connect(config.mongodbUri, { serverSelectionTimeoutMS: 5000 });
      console.log('[db] Connected to MongoDB');
      return;
    } catch (err) {
      console.error(
        `[db] Connection attempt ${attempt}/${config.dbConnectRetries} failed: ${err.message}`,
      );
      if (attempt === config.dbConnectRetries) throw err;
      await wait(config.dbRetryDelayMs);
    }
  }
}

async function start() {
  try {
    await connectWithRetry();
    await Promise.all([mongoose.model('Course').syncIndexes(), mongoose.model('Task').syncIndexes()]);
  } catch (err) {
    console.error('[db] Could not connect to MongoDB, exiting.', err.message);
    process.exit(1); // Compose (restart: unless-stopped) will start us again
  }

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`[api] Listening on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
  });

  // Graceful shutdown for `docker compose stop` / Ctrl+C
  const shutdown = (signal) => {
    console.log(`[api] ${signal} received, shutting down`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start();
