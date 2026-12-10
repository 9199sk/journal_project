import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env, validateRuntimeEnv } from './config/env.js';

const startServer = async () => {
  validateRuntimeEnv();
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.info(`[server] Listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.info(`[server] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((error) => {
  console.error('[server] Fatal startup error:', error);
  process.exit(1);
});
