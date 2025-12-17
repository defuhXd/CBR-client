import { env } from './config/env.js';
import { createApp } from './app.js';
import { connectMongo, disconnectMongo } from './db/mongo.js';
import { logger } from './shared/utils/logger.js';
import { closeRedis } from './shared/utils/cache.js';
import type { Server } from 'http';

let server: Server | null = null;

async function main() {
  await connectMongo();

  const app = createApp();
  server = app.listen(env.PORT, '0.0.0.0', () => {
    server!.keepAliveTimeout = 60_000;
    server!.headersTimeout = 65_000;
    server!.requestTimeout = 15_000;
    logger.info(`Server listening on http://0.0.0.0:${env.PORT}`);
    logger.info(`Swagger: http://0.0.0.0:${env.PORT}/docs`);
  });

  const shutdown = async (reason: string) => {
    logger.info({ reason }, 'Shutting down...');
    setTimeout(() => {
      logger.error('Force exit after timeout');
      process.exit(1);
    }, 10_000).unref();

    try {
      if (server) {
        await new Promise((resolve) => server?.close(resolve));
        logger.info('HTTP server closed');
      }
      await disconnectMongo();
      await closeRedis();
    } catch (err) {
      logger.error({ err }, 'Shutdown error');
    } finally {
      process.exit(0);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((e) => {
  logger.error(e, 'Fatal error');
  process.exit(1);
});
