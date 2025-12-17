import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { openapi } from './swagger/openapi.js';
import { mongoReady } from './db/mongo.js';

import pinoHttp from 'pino-http';
import { logger } from './shared/utils/logger.js';
import { applySecurity } from './middlewares/security.js';
import { requestContext } from './middlewares/requestContext.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFoundMiddleware } from './middlewares/notFound.middleware.js';
import { getRedisStatus } from './shared/utils/cache.js';

import { currencyRoutes } from './modules/currency/currency.router.js';
import { historyRoutes } from './modules/history/history.router.js';
import { preferencesRoutes } from './modules/preferences/preferences.router.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', parseTrustProxy(env.TRUST_PROXY));

  applySecurity(app);
  app.use(requestContext);
  const httpLogger = (pinoHttp as any)({
    logger,
    customProps: (req: any) => ({ requestId: req.requestId })
  });
  app.use(httpLogger);

  app.use(express.json({ limit: '200kb' }));
  app.use(express.urlencoded({ extended: false }));

  if (env.SWAGGER_ENABLED) {
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
  }

  app.use('/api/v1', currencyRoutes());
  app.use('/api/v1/history', historyRoutes());
  app.use('/api/v1/preferences', preferencesRoutes());

  app.get('/health', (_req, res) => res.json({ ok: true, uptime: process.uptime() }));
  app.get('/ready', async (_req, res) => {
    const mongo = mongoReady();
    const redis = getRedisStatus();
    const ok = mongo; // Redis is optional (memory fallback), so do not fail readiness on its unavailability
    const degraded = redis === 'unavailable';
    res.status(ok ? 200 : 503).json({ ok, mongo, redis, degraded });
  });

  app.use(notFoundMiddleware);
  app.use(errorHandler);
  return app;
}

function parseTrustProxy(value: unknown): any {
  if (typeof value === 'number') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (typeof value === 'string') {
    const num = Number(value);
    if (Number.isInteger(num)) return num;
    return value;
  }
  return false;
}
