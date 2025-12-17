import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import type { Express } from 'express';
import type { Store, Options } from 'express-rate-limit';
import { env } from '../config/env.js';
import { CLIENT_ID_HEADER } from '../shared/utils/client.js';
import { parseCorsOrigins } from '../shared/utils/cors.js';
import { redisClient } from '../shared/utils/cache.js';

class RedisRateLimitStore implements Store {
  prefix = 'ratelimit:';

  constructor(private redis = redisClient, private windowMs = 60_000) {}

  async increment(key: string) {
    if (!this.redis) throw new Error('Redis client not available');
    const redisKey = `${this.prefix}${key}`;

    const [incrRes, ttlRes] = (await this.redis
      .multi()
      .incr(redisKey)
      .pttl(redisKey)
      .exec()) as [any, any];

    const totalHits = Number(incrRes[1] ?? 0);
    let ttl = Number(ttlRes[1] ?? -1);
    if (ttl < 0) {
      await this.redis.pexpire(redisKey, this.windowMs);
      ttl = this.windowMs;
    }

    return { totalHits, resetTime: new Date(Date.now() + ttl) };
  }

  async decrement(_key: string) {
    // express-rate-limit calls decrement optionally; we do nothing because hits expire naturally
  }

  async resetKey(key: string) {
    if (!this.redis) return;
    await this.redis.del(`${this.prefix}${key}`);
  }

  async resetAll() {
    // Not implemented; not required for typical usage
  }
}

export function applySecurity(app: Express) {
  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin' },
      referrerPolicy: { policy: 'no-referrer' },
      contentSecurityPolicy:
        env.NODE_ENV === 'production'
          ? {
              useDefaults: true,
              directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"]
              }
            }
          : false
    })
  );
  app.use(compression());

  app.use(
    cors({
      origin: parseCorsOrigins(),
      credentials: false,
      exposedHeaders: [CLIENT_ID_HEADER, 'x-request-id']
    })
  );

  const redisStore: Store | undefined =
    redisClient && (redisClient as any).status === 'ready'
      ? new RedisRateLimitStore(redisClient, 60_000)
      : undefined;

  const limiterOptions: Partial<Options> = {
    windowMs: 60_000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false
  };
  if (redisStore) limiterOptions.store = redisStore;

  app.use(rateLimit(limiterOptions));
}
